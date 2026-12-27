/* ===== core.js: כלי עזר משותפים לכל המודולים (Kita) ===== */
window.Kita = (function () {
  const worlds = [];
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[R(0, a.length - 1)];
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const lcm = (a, b) => a / gcd(a, b) * b;
  const fmt = n => n.toLocaleString('en-US', { maximumFractionDigits: 6 });
  /* L: עוטף תרגיל כך שייקרא משמאל לימין. F: שבר. M: מספר מעורב. BOX: ריבוע ריק */
  const L = s => `<bdi dir="ltr" class="m">${s}</bdi>`;
  const at = x => /</.test(x) ? "?" : x;
  const F = (n, d) => `<span class="fr" data-n="${at(n)}" data-d="${at(d)}"><i>${n}</i><i>${d}</i></span>`;
  const M = (w, n, d) => `<span class="mx">${w}${F(n, d)}</span>`;
  const BOX = '<span class="bx">?</span>';
  const mixed = (n, d) => { const w = Math.floor(n / d), r = n % d; return !r ? String(w) : w ? M(w, r, d) : F(n, d); };
  const cop = (lo, hi) => { let d, n; do { d = R(lo, hi); n = R(1, d - 1); } while (gcd(n, d) > 1); return [n, d]; };

  /* ---------- ציורים ---------- */
  const T = (x, y, s, c = '') => `<text x="${x}" y="${y}" class="${c}" text-anchor="middle" dominant-baseline="central"${/[א-ת]/.test(s) ? ' direction="rtl"' : ''}>${s}</text>`;
  const svg = (w, h, b, max) => `<svg class="fig" viewBox="0 0 ${w} ${h}" style="max-width:${max || w}px" role="img" aria-label="סרטוט">${b}</svg>`;
  /* פס שבר: d חלקים, n צבועים */
  const bar = (n, d) => {
    const bars = Math.max(1, Math.ceil(n / d)), W = 280, g = 10, w = (W - g * (bars - 1)) / bars; let b = '';
    for (let k = 0; k < bars; k++) for (let i = 0; i < d; i++) b += `<rect x="${k * (w + g) + i * w / d + 2}" y="2" width="${w / d}" height="34" class="${k * d + i < n ? 'on' : 'off'}"/>`;
    return svg(W + 4, 38, b, 300);
  };
  const bars2 = (a, b) => `<div class="bars" dir="ltr"><span>${F(a[0], a[1])}</span>${bar(a[0], a[1])}<span>${F(b[0], b[1])}</span>${bar(b[0], b[1])}</div>`;
  /* ישר מספרים. pts: [{k: מספר השנתה, l: שם}], tap: האם אפשר ללחוץ על השנתות */
  const line = (d, max, pts = [], tap) => {
    const W = 340, x = k => 20 + k * (W - 40) / (d * max); let b = `<line x1="6" y1="46" x2="${W - 6}" y2="46" class="ax"/>`;
    for (let k = 0; k <= d * max; k++) {
      const big = k % d === 0;
      b += `<line x1="${x(k)}" x2="${x(k)}" y1="${big ? 32 : 38}" y2="${big ? 60 : 54}" class="ax${big ? ' b' : ''}"/>` + (big ? T(x(k), 76, String(k / d), 'lab') : '');
      if (tap) b += `<g class="tap" data-t="${k}" tabindex="0" role="button" aria-label="שנתה ${k}"><rect x="${x(k) - (W - 40) / (d * max) / 2}" y="14" width="${(W - 40) / (d * max)}" height="54" fill="transparent"/><circle cx="${x(k)}" cy="46" r="6"/></g>`;
    }
    pts.forEach(p => b += `<circle cx="${x(p.k)}" cy="46" r="7" class="pt"/>` + T(x(p.k), 18, p.l || '?', 'lab big'));
    return svg(W, 90, b, 460);
  };
  /* מרובע לפי קודקודים, סימוני צלעות (ticks) וזוויות ישרות */
  const poly = (p, o = {}) => {
    const c = [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
    let b = `<polygon points="${p.map(q => q.join()).join(' ')}" class="shape"/>`;
    p.forEach((q, i) => {
      const r = p[(i + 1) % p.length], z = p[(i + p.length - 1) % p.length], dx = r[0] - q[0], dy = r[1] - q[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
      const vx = (z[0] - q[0]), vy = (z[1] - q[1]), vl = Math.hypot(vx, vy);
      const t = o.ticks && o.ticks[i];
      for (let k = 0; k < t; k++) { const off = (k - (t - 1) / 2) * 6, mx = (q[0] + r[0]) / 2 + ux * off, my = (q[1] + r[1]) / 2 + uy * off; b += `<line x1="${mx - uy * 7}" y1="${my + ux * 7}" x2="${mx + uy * 7}" y2="${my - ux * 7}" class="tick"/>`; }
      if (o.right) { const s = 11, a = [q[0] + ux * s, q[1] + uy * s], e = [q[0] + vx / vl * s, q[1] + vy / vl * s]; b += `<polyline points="${a} ${a[0] + e[0] - q[0]},${a[1] + e[1] - q[1]} ${e}" class="ra"/>`; }
      if (o.names) { const ex = q[0] - c[0], ey = q[1] - c[1], el = Math.hypot(ex, ey); b += T(q[0] + ex / el * 15, q[1] + ey / el * 15, o.names[i], 'lab big'); }
      if (o.ang && o.ang[i]) { const ex = c[0] - q[0], ey = c[1] - q[1], el = Math.hypot(ex, ey); b += T(q[0] + ex / el * 32, q[1] + ey / el * 32 + 2, o.ang[i], 'lab ang'); }
      if (o.sides && o.sides[i]) { const mx = (q[0] + r[0]) / 2, my = (q[1] + r[1]) / 2, ex = mx - c[0], ey = my - c[1], horiz = Math.abs(dx) > Math.abs(dy); b += T(mx + (horiz ? 0 : Math.sign(ex) * 30), my + (horiz ? Math.sign(ey) * 17 : 0), o.sides[i], 'lab'); }
    });
    return b;
  };
  /* מלבן עם מידות: w,h המידות האמיתיות, lw,lh הכיתוב */
  const rect = (w, h, lw, lh, o = {}) => {
    const s = Math.min(190 / w, 110 / h), W = w * s, H = h * s, x = (300 - W) / 2, y = 14;
    return svg(300, H + 50, poly([[x, y], [x + W, y], [x + W, y + H], [x, y + H]], { right: true, ticks: o.sq ? [1, 1, 1, 1] : null, sides: ['', lh, lw, ''] }) + (o.mid ? T(150, y + H / 2, o.mid, 'lab big') : ''), 330);
  };
  const K = { worlds, add: w => { worlds.push(w); }, R, pick, shuf, gcd, lcm, fmt, L, F, M, BOX, mixed, cop, svg, T, bar, bars2, line, poly, rect };
  return K;
})();
