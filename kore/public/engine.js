/* Kore engine: no screen code here, so it can be tested with node. */
(function (root) {
  'use strict';
  var D = root.D || (typeof require !== 'undefined' ? require('./data.js') : null);
  var GAP = [1, 1, 2, 4, 7, 14, 30];
  var CONF = ['בכ', 'דר', 'החת', 'וזן', 'םס', 'גנ', 'טמ', 'עצ', 'ךןד', 'פכ', 'ףץ'];
  var PRE = { 'ב': 'in, at, on', 'ה': 'the', 'ל': 'to, for', 'מ': 'from', 'ו': 'and', 'ש': 'that', 'כש': 'when' };
  var LET = [['א', 'silent', 'alef'], ['ב', 'b / v', 'bet'], ['ג', 'g', 'gimel'], ['ד', 'd', 'dalet'], ['ה', 'h', 'he'], ['ו', 'v / o / u', 'vav'], ['ז', 'z', 'zayin'], ['ח', 'ch', 'chet'], ['ט', 't', 'tet'], ['י', 'y / i', 'yod'], ['כ', 'k / ch', 'kaf'], ['ך', 'ch', 'final kaf'], ['ל', 'l', 'lamed'], ['מ', 'm', 'mem'], ['ם', 'm', 'final mem'], ['נ', 'n', 'nun'], ['ן', 'n', 'final nun'], ['ס', 's', 'samech'], ['ע', 'silent', 'ayin'], ['פ', 'p / f', 'pe'], ['ף', 'f', 'final pe'], ['צ', 'tz', 'tzadi'], ['ץ', 'tz', 'final tzadi'], ['ק', 'k', 'kof'], ['ר', 'r', 'resh'], ['ש', 'sh / s', 'shin'], ['ת', 't', 'tav']];
  var W = {}; D.W.forEach(function (w, i) { W[w[0]] = { he: w[0], nk: w[1], tr: w[2], en: w[3], f: w[4], i: i }; });
  var L = D.W.map(function (w) { return W[w[0]]; });
  var rnd = Math.random;
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function day(t) { var d = new Date(t || Date.now()); return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); }

  function look(a, b) { if (a === b) return 0; for (var i = 0; i < CONF.length; i++) if (CONF[i].indexOf(a) >= 0 && CONF[i].indexOf(b) >= 0) return 0.3; return 1; }
  function dist(a, b) {
    var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { var q = [i]; for (j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + look(a[i - 1], b[j - 1])); p = q; }
    return p[b.length];
  }
  /* meanings that would also be right must never be a wrong option */
  function parts(en) { return en.toLowerCase().replace(/\([^)]*\)/g, '').split(/[,;]/).map(function (x) { return x.replace(/^\s*to /, '').replace(/[^a-z ]/g, '').trim(); }).filter(Boolean); }
  function sameMeaning(a, b) {
    var A = parts(a), B = parts(b);
    return A.some(function (x) { return B.some(function (y) { return x === y || x.split(' ').some(function (t) { return t.length > 3 && y.split(' ').indexOf(t) >= 0; }); }); });
  }
  function near(w, n) {
    var c = L.filter(function (x) { return x !== w && !sameMeaning(x.en, w.en) && x.tr !== w.tr; })
      .map(function (x) { return [dist(w.he, x.he) + rnd() * 0.8, x]; }).sort(function (a, b) { return a[0] - b[0]; });
    var out = [];
    for (var i = 0; i < c.length && out.length < n; i++) if (!out.some(function (o) { return sameMeaning(o.en, c[i][1].en) || o.tr === c[i][1].tr; })) out.push(c[i][1]);
    return out;
  }
  /* which lookalike letters did the reader swap? */
  function swaps(a, b) {
    var o = []; if (a.length !== b.length) return o;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) { if (look(a[i], b[i]) < 1) o.push([a[i], b[i]]); else return []; }
    return o;
  }
  function fakes(w) {
    var o = [];
    for (var i = 0; i < w.length; i++) CONF.forEach(function (c) {
      if (c.indexOf(w[i]) < 0) return;
      c.split('').forEach(function (x) {
        if (x === w[i]) return; var fin = 'ךםןףץ'.indexOf(x) >= 0;
        if (fin !== (i === w.length - 1) && (fin || 'כמנפצ'.indexOf(x) >= 0)) return;
        var s = w.slice(0, i) + x + w.slice(i + 1); if (o.every(function (q) { return q[0] !== s; })) o.push([s, pair(w[i], x)]);
      });
    });
    return o;
  }
  function pair(a, b) { return [a, b].sort().join('/'); }

  function fresh() { return { id: 'kore', v: 1, w: {}, tx: {}, mix: {}, sk: {}, days: {}, flash: 600, nn: 8, base: null, last: 0, n: 0 }; }
  function quick(he) { return 1000 + 110 * he.length; }
  /* one counted result per word per day; a repeat in the same session never counts as known */
  function answer(s, he, ok, ms, help, rep, now) {
    var t = day(now), r = s.w[he], first = !r; if (!r) r = s.w[he] = { b: 0, d: 0, g: [], l: 0 };
    s.n++;
    var fast = ok && !help && ms > 0 && ms <= quick(he);
    if (!ok) { r.b = 0; r.d = t + 1; r.l = t; r.x = t; return { fast: false, first: first }; }
    if (rep || r.x === t || r.l === t) { if (!r.d) r.d = t + 1; return { fast: fast, first: first }; }
    if (help) r.b = Math.max(1, Math.min(r.b, 2));
    else if (fast) { r.b = first ? 3 : Math.min(6, r.b + 1); if (r.g.indexOf(t) < 0) r.g.push(t); if (r.g.length > 6) r.g.shift(); }
    else r.b = first ? 1 : Math.max(1, Math.min(3, r.b + 1));
    r.l = t; r.d = t + GAP[r.b]; r.ms = Math.round(ms);
    return { fast: fast, first: first };
  }
  function glance(s, he) { var r = s.w[he]; return !!(r && r.b >= 3 && r.g.length >= 3); }
  function counts(s) {
    var g = 0, l = 0, cg = 0, cl = 0;
    L.forEach(function (w) { var r = s.w[w.he]; if (!r) return; if (glance(s, w.he)) { g++; cg += w.f; } else { l++; } if (r.b >= 1) cl += w.f; });
    return { glance: g, learning: l, total: L.length, cov: cg / 1000, covl: cl / 1000, max: L.reduce(function (a, w) { return a + w.f; }, 0) / 1000 };
  }
  function due(s, n, now) {
    var t = day(now);
    return L.filter(function (w) { var r = s.w[w.he]; return r && r.d <= t && r.l !== t; }).sort(function (a, b) { return s.w[a.he].b - s.w[b.he].b || s.w[a.he].d - s.w[b.he].d; }).slice(0, n);
  }
  function fresh_(s, n) { return L.filter(function (w) { return !s.w[w.he]; }).slice(0, n); }
  function mixup(s, a, b, ok) { var k = pair(a, b), m = s.mix[k] || (s.mix[k] = [0, 0]); m[ok ? 0 : 1]++; if (m[0] + m[1] > 24) { m[0] = Math.round(m[0] / 2); m[1] = Math.round(m[1] / 2); } }
  function weak(s) { return Object.keys(s.mix).filter(function (k) { var m = s.mix[k]; return m[1] >= 2 && m[1] / (m[0] + m[1]) >= 0.25; }).sort(function (a, b) { return s.mix[b][1] - s.mix[a][1]; }); }

  /* exercise builders */
  var SURF = ['sign', 'news', 'chat', 'note', 'menu', 'book'];
  function exWord(s, w, o) {
    o = o || {}; var r = s.w[w.he], b = r ? r.b : -1, k = o.k;
    if (!k) k = b < 0 ? 'read' : b === 0 ? pick(['read', 'hear']) : b >= 3 ? pick(['flash', 'read', 'hear']) : pick(['read', 'read', 'hear']);
    var n = near(w, 3);
    return { k: k, w: w, nik: !!o.nik, rep: !!o.rep, surf: o.surf || (b < 2 ? pick(['sign', 'book', 'news']) : pick(SURF)), opt: shuf([w].concat(n)) };
  }
  function exLetterWord(s, p) {
    var pool = L.filter(function (w) { return w.he.length >= 2 && w.he.length <= 5 && w.he.indexOf(' ') < 0; }), i, w, f;
    for (i = 0; i < 80; i++) {
      w = pick(pool); f = fakes(w.he).filter(function (x) { return !W[x[0]]; });
      if (p) { var m = f.filter(function (x) { return x[1] === p; }); if (!m.length) continue; f = [pick(m)].concat(shuf(f.filter(function (x) { return x !== m[0]; }))); var seen = {}; f = f.filter(function (x) { if (seen[x[0]]) return false; return seen[x[0]] = 1; }); } else f = shuf(f);
      if (f.length) return { k: 'lw', w: w, p: f[0][1], opt: shuf([[w.he, '']].concat(f.slice(0, 2))) };
    }
    return p ? exLetterWord(s) : null;
  }
  function exLetter(cur, l) {
    l = l || pick(LET); var o = shuf(LET.filter(function (x) { return x[1] !== l[1] && x[0] !== l[0]; })).sort(function (a, b) { return look(a[0], l[0]) - look(b[0], l[0]); }), c = [];
    o.forEach(function (x) { if (c.length < 3 && !c.some(function (y) { return y[1] === x[1]; })) c.push(x); });
    return cur ? { k: 'cur', l: l, opt: shuf([l].concat(LET.filter(function (x) { return x[0] !== l[0]; }).sort(function () { return rnd() - 0.5; }).sort(function (a, b) { return look(a[0], l[0]) - look(b[0], l[0]); }).slice(0, 3))) } : { k: 'let', l: l, opt: shuf([l].concat(c)) };
  }
  function exPeel(p) {
    var o = shuf(D.P.filter(function (x) { return x.k === p.k && x.e !== p.e && x.w !== p.w; })).sort(function (a, b) { return sc(b) - sc(a); });
    function sc(x) { return (x.parts[x.core] === p.parts[p.core] ? 2 : 0) + (x.parts[0] === p.parts[0] ? 1 : 0); }
    var c = []; o.forEach(function (x) { if (c.length < 3 && c.every(function (y) { return y.e !== x.e; })) c.push(x); });
    var at = 0; for (var i = 0; i < (p.k === 'p' ? p.core : p.core + 1); i++) at += p.parts[i].length;
    return { k: 'peel', p: p, at: at, opt: shuf([p].concat(c)) };
  }
  function exHomo(h, q) { return { k: 'homo', h: h, q: q, opt: shuf(h.o.map(function (o, i) { return [o[0], o[1], i]; }).filter(function (o) { return o[1] !== 'x'; })) }; }
  function exRoot(r, i) { return { k: 'root', r: r, x: r.w[i], opt: shuf(r.w) }; }
  function exSent(x) { return { k: 'sent', x: x, opt: shuf([x].concat(shuf(D.S.filter(function (y) { return y !== x; })).sort(function (a, b) { return Math.abs(a[0].length - x[0].length) - Math.abs(b[0].length - x[0].length); }).slice(0, 2))) }; }
  /* rotate through a skill's items: least practised first */
  function rot(s, key, list, n, id) {
    var m = s.sk[key] || (s.sk[key] = {});
    return shuf(list).sort(function (a, b) { return (m[id(a)] || 0) - (m[id(b)] || 0); }).slice(0, n);
  }
  function did(s, key, id, ok) { var m = s.sk[key] || (s.sk[key] = {}); m[id] = Math.max(0, (m[id] || 0) + (ok ? 1 : -1)); }
  var SKILLS = ['peel', 'homo', 'root', 'sent', 'hand'];
  function skill(s, k, n) {
    if (k === 'peel') return rot(s, 'peel', D.P, n || 6, function (p) { return p.w; }).map(exPeel);
    if (k === 'homo') { var all = []; D.H.forEach(function (h) { h.s.forEach(function (q) { all.push([h, q]); }); }); return rot(s, 'homo', all, n || 6, function (a) { return a[1][0]; }).map(function (a) { return exHomo(a[0], a[1]); }); }
    if (k === 'root') { var r = rot(s, 'root', D.R, Math.ceil((n || 5) / 5), function (x) { return x.r; }), o = []; r.forEach(function (x) { shuf(x.w.map(function (_, i) { return i; })).forEach(function (i) { o.push(exRoot(x, i)); }); }); return o; }
    if (k === 'sent') return rot(s, 'sent', D.S, n || 5, function (x) { return x[0]; }).map(exSent);
    if (k === 'hand') { var w = L.filter(function (x) { return s.w[x.he] && s.w[x.he].b >= 1; }); if (w.length < 6) w = L.slice(0, 40); var a = []; for (var i = 0; i < 3; i++) a.push(exLetter(true)); return a.concat(shuf(w).slice(0, (n || 6) - 3).map(function (x) { return exWord(s, x, { k: 'read', surf: 'note', rep: true }); })); }
    if (k === 'letters') { var z = [], wk = weak(s); for (var j = 0; j < (n || 10); j++) z.push(j % 3 === 2 ? exLetter(false) : exLetterWord(s, wk.length ? wk[j % wk.length] : null)); return z; }
  }
  function text(s, lv) {
    lv = lv || level(s);
    var c = D.T.filter(function (t) { return t.lv === lv; });
    return c.slice().sort(function (a, b) { return (s.tx[a.id] || []).length - (s.tx[b.id] || []).length || D.T.indexOf(a) - D.T.indexOf(b); })[0];
  }
  function level(s) {
    var b = s.base && s.base.ok > 0 ? (s.base.wpm < 40 ? 1 : s.base.wpm < 80 ? 2 : 3) : 1;
    for (var l = b; l < 3; l++) { var t = D.T.filter(function (x) { return x.lv === l; }), r = t.filter(function (x) { return (s.tx[x.id] || []).some(function (y) { return y.ok >= 1; }); }); if (r.length < Math.min(6, t.length)) return l; }
    return 3;
  }
  function today(s, now) {
    var q = [], d = due(s, 12, now), wk = weak(s), i;
    d.forEach(function (w) { q.push(exWord(s, w)); });
    for (i = 0; i < Math.min(3, wk.length); i++) q.push(exLetterWord(s, wk[i]));
    var n = []; fresh_(s, Math.max(5, (s.nn || 8) - (d.length >= 12 ? 3 : 0))).forEach(function (w) { n.push(exWord(s, w, { k: 'read' })); });
    var doneDays = Object.keys(s.days).filter(function (k) { return s.days[k].done; }).length, sk = SKILLS[doneDays % SKILLS.length];
    return { warm: q, fresh: n, sk: sk, skill: skill(s, sk), text: text(s) };
  }
  /* more new words a day when most are read at first sight, fewer when they are not */
  function pace(s, tot, fast) { var n = s.nn || 8; if (tot < 4) return n; if (fast / tot >= 0.75) n += 4; else if (fast / tot < 0.4) n -= 2; return s.nn = Math.max(5, Math.min(20, n)); }
  function words(t) { return t.x.reduce(function (a, l) { return a + l.filter(function (w) { return /[א-ת0-9]/.test(w[0]); }).length; }, 0); }
  function log(s, sec, now, done) { var k = day(now), d = s.days[k] || (s.days[k] = { s: 0 }); d.s += Math.round(sec); if (done) d.done = 1; s.last = Date.now(); }
  function score(s) { return (s && s.n || 0) + Object.keys(s && s.tx || {}).length * 5; }
  function strip(x) { return x.replace(/[\u0591-\u05bd\u05bf-\u05c7]/g, ''); }
  /* find a word from pasted text in the bank, also behind up to three attached letters */
  function findWord(tok) {
    var w = strip(tok).replace(/[^א-ת]/g, ''), i; if (!w) return null;
    if (W[w]) return { w: W[w], pre: '' };
    for (i = 1; i <= 3 && w.length - i >= 2; i++) { if (!/^(ו?(כש|ש)?[הבלמכ]?ה?)$/.test(w.slice(0, i))) continue; if (W[w.slice(i)]) return { w: W[w.slice(i)], pre: w.slice(0, i) }; }
    return null;
  }
  var K = { D: D, W: W, L: L, LET: LET, PRE: PRE, CONF: CONF, SKILLS: SKILLS, pick: pick, shuf: shuf, day: day, near: near, swaps: swaps, fakes: fakes, pair: pair, fresh: fresh, quick: quick, answer: answer, glance: glance, counts: counts, due: due, newWords: fresh_, mixup: mixup, weak: weak, exWord: exWord, exLetter: exLetter, exLetterWord: exLetterWord, skill: skill, did: did, text: text, level: level, today: today, words: words, pace: pace, log: log, score: score, strip: strip, findWord: findWord, sameMeaning: sameMeaning, exPeel: exPeel, exHomo: exHomo, exRoot: exRoot };
  root.K = K; if (typeof module !== 'undefined') module.exports = K;
})(typeof window !== 'undefined' ? window : globalThis);
