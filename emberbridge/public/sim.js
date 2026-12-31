// Game rules only: no drawing, no sound. The page and the balance test both run this file.
import CFG from './config.js';
export const radius = n => .2 + .235 * Math.sqrt(n);
const HALF = { heavy: .5, ram: 1.25, blob: .42, bat: .34, mini: .22, drummer: .36 };
export const POWERS = ['rapid', 'pierce', 'blast', 'shield', 'frost', 'cage'];
export class Sim {
  constructor({ seed, level = 1, up = {}, luck = 1 } = {}) {
    this.perks = {}; this.choice = null; this.ember = 0; this.hot = 0; this.used = 0; this.bq = []; this.s2 = (luck * 7907 + 11) >>> 0; this.kc = this.kw = this.sc = 0; this.spree = 0; this.spreeT = 0; this.tierS = 0; this.bestSpree = 0; this.pay = 0; this.nib = 0; this.frenzy = 0; this.waves = [];
    const c = this.c = CFG, L = this.L = level; this.s = (seed ?? [].concat(this.c.seeds[(level - 1) % (this.c.seeds.length || 1)] ?? 1)[0]) + level * 7919; this.up = up;
    this.t = 0; this.dist = 0; this.x = this.tx = 0; this.units = []; this.foes = []; this.bolts = []; this.events = []; this.gates = []; this.crates = []; this.boss = null;
    this.state = 'run'; this.kills = 0; this.peak = 1; this.lost = 0; this.bonus = 0;
    this.rate = 1 + .06 * (up.fire || 0); this.dmg = 1 + .12 * (up.dmg || 0); this.pierce = c.pierce; this.speed = c.scroll(L); this.march = c.march(L);
    this.weapon = 'bow'; this.tier = 1; this.haz = []; this.burn = []; this.tight = 0; this.rally = 0; this.inv = 0; this.dashCd = 0; this.blast = 0; this.frost = 0; this.shield = 0;
    this.build(); this.recruit(1 + (up.squad || 0));
  }
  rnd() { this.s = (this.s * 1664525 + 1013904223) >>> 0; return this.s / 4294967296; }
  luck() { this.s2 = (this.s2 * 1664525 + 1013904223) >>> 0; return this.s2 / 4294967296; }
  pick(a) { return a[Math.floor(this.rnd() * a.length)]; }
  // ---- level builder: a string of small decisions, each harder than the last
  build() {
    const c = this.c, L = this.L, W = c.lane; let d = 17, last = ''; const marks = []; const n = c.steps(L), plan = [];
    const intro = ['pair', 'horde', 'arms', 'horde', 'pair', 'crates', 'horde', 'greed', 'arms', 'pair', 'horde'];
    for (let i = 0; i < n; i++) {
      let k = L === 1 ? intro[i] : i === 0 ? 'pair' : i === 1 ? 'horde' : i === 2 || i === Math.round(n * .55) ? 'arms' : null;
      if (!k) { const bag = last === 'horde' || last === 'greed' || last === 'swarm' || last === 'ram' ? ['pair', 'pair', 'crates', 'crates', 'greed', 'lock'] : ['horde', 'horde', 'horde', 'greed', ...(i > 4 && L >= c.enemyFrom.bat ? ['swarm'] : []), ...(i > 5 && L >= c.enemyFrom.ram ? ['ram'] : [])]; do k = this.pick(bag); while (k === last && k !== 'horde'); }
      plan.push(k); last = k;
      marks.push([d, c.expect(i, L)]); const p = c.expect(i, L), s = this.rnd() < .5 ? -1 : 1, g = (x, o) => this.gates.push({ z: -d, x, w: 3.7, hit: 0, acc: 0, ...o });
      if (k === 'pair') {
        const base = Math.max(2, Math.round(p * .16)), r = this.rnd(), bad = -Math.round(p * (.22 + .02 * L)) - 2, cap = Math.round(p * .6) + 4;
        if (i === 0) { g(-W, { v: 1, cap }); g(W, { v: -4, cap }); }
        else if (r < .45) { g(s * W, { v: base, cap: Math.round(cap * .7) }); g(-s * W, { v: bad, cap: cap * 2 }); }       // safe now, or shoot the red one until it pays
        else if (r < .75 && L > 1) { g(s * W, { v: bad, cap }); g(-s * W, { kind: 'div' }); }                                // no free lunch
        else { g(s * W, { v: bad, cap }); g(-s * W, { v: Math.round(bad * 1.7), cap: cap * 2 }); }
        d += 13;
      } else if (k === 'lock') { g(s * W, { kind: 'mul', lock: c.lockHp(p, L), max: c.lockHp(p, L) }); g(-s * W, { v: Math.max(1, Math.round(p * .1)), cap: Math.round(p * .4) + 3 }); d += 14; }
      else if (k === 'arms') {   // a choice of two weapons; the second rack can improve the one you carry
        const all = Object.keys(c.weaponFrom).filter(w => L >= c.weaponFrom[w]), a = i > 4 ? 'better' : L > 1 && c.weaponFrom[all.at(-1)] === L ? all.at(-1) : this.pick(all); let b; do b = this.pick(all); while (b === a || (i > 4 && all.length > 2 && b === this.first)); this.first = a;
        const hp = c.rackHp(p, L); for (const [x, prize] of [[s * W, a], [-s * W, b]]) this.crates.push({ z: -d, x, hp, max: hp, prize, arms: true, hit: 0, p });
        d += 15;
      } else if (k === 'swarm') { const m = Math.round(4 + p * .3); this.pack(d, m, 'bat', s * W); this.pack(d + 7, m, L >= c.enemyFrom.bat + 2 ? 'runner' : 'bat', -s * W); d += 17; }
      else if (k === 'ram') { const m = L > 6 ? 2 : 1; for (let j = 0; j < m; j++) this.ram(j ? -s * 2.6 : s * 2.6, d + j * 9, p); this.block(d + 5, Math.round(c.horde(p, L) * .5), -s * 1.8, 8, p); d += 17 + m * 5; }
      else if (k === 'crates') {
        const a = L === 1 && i < 5 ? 'rapid' : this.pick(POWERS); let b; do b = this.pick(POWERS); while (b === a);
        const hp = c.crateHp(p, L); for (const [x, prize] of [[s * W, a], [-s * W, b]]) this.crates.push({ z: -d - (x > 0 ? 0 : 3.2), x, hp, max: hp, prize, hit: 0, p });
        if (L > 1 && this.rnd() < .5) this.pack(d + 13, Math.round(3 + p * .22), 'runner', this.pick([-W, W]));
        d += 17;
      } else if (k === 'greed') {   // a lane of recruits beside a marching horde
        const m = 5 + Math.min(4, L); for (let j = 0; j < m; j++) this.gates.push({ z: -d - j * 2.7, x: s * W, w: 2.6, v: 1, cap: Math.round(2 + p * .12), hit: 0, acc: 0 });
        d += 5 + this.block(d + 4, Math.round(c.horde(p, L) * .8), -s * W, 8, p); d = Math.max(d, 0) + 9;
      } else d += this.block(d, c.horde(p, L), this.pick([-1.6, 0, 1.6]), 11, p) + 9;
    }
    this.flow(marks, d + 25); this.plan = plan; this.end = d + 26; this.chests = [];
    this.swarms(marks, plan); this.avg = this.foes.length / (this.end / this.speed); { const k = c.spree.big(this.avg); this.goals = [...c.spree.steps.map(v => Math.round(v * k / 10) * 10), Infinity]; }
    // chests stand where nothing else does
    { const solid = [...this.gates, ...this.crates].map(o => -o.z), room = d => Math.min(...solid.map(q => Math.abs(q - d))); for (const q of c.picks(L)) { const w = Math.max(20, q * (this.end - 62)); let best = null, bv = 1e9; for (let d = 16; d < this.end - 60; d++) { if (this.chests.some(o => Math.abs(o.d - d) < 16)) continue; const v = Math.abs(d - w) + Math.max(0, 5 - room(d)) * 30; if (v < bv) bv = v, best = d; } if (best !== null) this.chests.push({ d: best, z: -best, open: 0 }); } this.chests.sort((a, b) => a.d - b.d); this.chests.at(-1).last = true; }
    this.bossHp = Math.round(c.boss.hp(c.expect(n, L), L) * (1 + (c.more(L, 1, c) - 1) * c.boss.share));
  }
  // fill every quiet stretch with a winding column plus stragglers
  // hundreds of small monsters on top of the plan: around the raiders, along the road, and now and then a flood
  swarms(marks, plan) {
    const c = this.c.imp, L = this.L, r = () => { this.s3 = ((this.s3 ?? this.s ^ 0x5bd1e995) * 1664525 + 1013904223) >>> 0; return this.s3 / 4294967296; }, imp = (x, d) => this.foes.push({ x: Math.max(-4.4, Math.min(4.4, x)), z: -d, type: 'imp', ox: r() - .5, hp: 1, big: false, armor: 0, ph: r() * 6.28, hit: 0, vx: 0 });
    for (const f of this.foes.filter(f => f.type === 'grunt')) { let n = c.with(L) + r(); while (n-- >= 1) imp(f.x + (r() - .5) * 2.6, -f.z + r() * 3 - 2); }
    let since = 2; marks.forEach(([d, p], i) => { if (i < 2 || !(plan[i] === 'horde' || plan[i] === 'greed' || plan[i] === 'swarm') || ++since < 2) return; since = 0; const n = c.flood(p, L), at = d - 3; this.waves.push({ z: -at, n }); for (let j = 0; j < n; j++) imp((r() * 2 - 1) * 4.1, at + r() * (3 + n * .03)); });
  }
  flow(marks, end) {
    const L = this.L, busy = new Set(this.foes.map(f => Math.floor(-f.z))), ph = this.rnd() * 6.28; let due = 0, m = 0;
    for (let d = 24; d < end; d++) {
      while (m < marks.length - 1 && marks[m + 1][0] <= d) m++; if (busy.has(d) || busy.has(d - 1)) continue;
      for (due += this.c.stream(marks[m][1], L) * Math.sqrt(this.c.more(L, this.late = Math.min(1, marks[m][1] / this.c.expect(this.c.steps(L), L)), this.c)); due >= 1; due--) { const lone = this.rnd() < .35; this.foe(lone ? this.rnd() * 7.8 - 3.9 : Math.sin(d / 8 + ph) * 2.6 + (this.rnd() - .5) * 1.3, -d - this.rnd(), L > 3 && this.rnd() < .03 ? 'shield' : 'grunt'); }
    }
  }
  block(d, n, x, wide, p) {
    const q = this.late = Math.min(1, p / this.c.expect(this.c.steps(this.L), this.L)); n = Math.round(n * this.c.more(this.L, q, this.c));
    const L = this.L, cols = Math.min(wide, Math.max(3, Math.ceil(Math.sqrt(n * 1.1)))), rows = Math.ceil(n / cols), hv = L > 2 || p > 16 ? Math.floor(n / Math.max(26, 62 - 4 * L)) : 0, bm = L > 1 ? Math.floor(n / 70) : 0;
    for (let i = 0; i < n; i++) {
      const c = i % cols, r = Math.floor(i / cols); let type = 'grunt';
      if (L > 1 && r === 0 && n > 18 && (c + 1) % Math.max(2, 5 - Math.floor(L / 2)) === 0) type = 'shield';
      if (hv && i % Math.floor(n / hv) === Math.floor(n / hv / 2)) type = 'heavy'; if (bm && i % Math.floor(n / bm) === Math.floor(n / bm / 3)) type = 'bomber';
      if (L >= this.c.enemyFrom.blob && r > 0 && n > 40 && i % 55 === 20) type = 'blob';
      if (L >= this.c.enemyFrom.archer && r === rows - 1 && n > 40 && c % 4 === 1 && c < 1 + L) type = 'archer';
      if (L >= this.c.enemyFrom.drummer && n > 60 && r === rows >> 1 && c === cols >> 1) type = 'drummer';
      this.foe(x + (c - (cols - 1) / 2) * .4 + (r % 2 ? .1 : -.1) + (this.rnd() - .5) * .12, -d - r * .37 - this.rnd() * .1, type);
    }
    return rows * .37;
  }
  pack(d, n, type, x) { for (let i = 0; i < n; i++) this.foe(x + (this.rnd() - .5) * 3, -d - this.rnd() * 3.5, type); }
  foe(x, z, type = 'grunt') { const h = this.c.hp[type]; this.foes.push({ x: Math.max(-4.3, Math.min(4.3, x)), z, type, ox: this.rnd() - .5, hp: typeof h === 'function' ? h(this.L) : h, big: type === 'heavy', armor: 0, ph: this.rnd() * 6.28, hit: 0, vx: 0 }); if (type === 'grunt' && this.late > 0 && this.rnd() < this.c.tough(this.L, this.late)) { const f = this.foes.at(-1); f.armor = 1; f.hp = 2; } }
  ram(x, d, p) { this.foe(x, -d, 'ram'); const f = this.foes.at(-1); f.x = x; f.hp = f.max = this.c.ramHp(p, this.L); }
  // ---- cards: three to choose from, at least one that fits what you already have
  offer() {
    const P = this.c.perks, own = this.perks, all = Object.keys(P).filter(k => !own[k] && this.L >= P[k].from && (!P[k].after || P[k].after.some(q => own[q]) || (k === 'conduct' && this.weapon === 'storm') || (k === 'chain' && this.weapon === 'flask')));
    const out = [], fit = all.filter(k => P[k].after); if (fit.length) out.push(fit[Math.floor(this.luck() * fit.length)]);
    for (let g = 0; out.length < 3 && all.length > out.length && g < 200; g++) { const k = all[Math.floor(this.luck() * all.length)]; if (!out.includes(k) && (g > 60 || !out.some(q => P[q].tag === P[k].tag))) out.push(k); }
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(this.luck() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } this.choice = out; this.events.push({ k: 'pick', cards: out });
  }
  combo(k) { const P = this.c.perks, own = Object.keys(this.perks); return own.filter(o => (P[k].after || []).includes(o) || (P[o].after || []).includes(k)); }
  choose(k) { if (!this.choice?.includes(k)) return false; const n = this.combo(k).length; this.perks[k] = this.c.perks[k]; this.choice = null; this.inv = Math.max(this.inv, .35); this.events.push({ k: 'card', card: k, combo: n }); return true; }
  // ---- the ember
  get heat() { return this.perks.chain ? this.c.perks.chain.boss : 1.6; }   // what an explosive shot does to gates, crates and bosses
  get need() { return this.c.ember.need(this.units.length, this.L); }
  spend(what) {
    if (this.ember < 1 || this.state !== 'run' || this.choice || this.hot > 0) return false; this.ember = 0; this.used++;
    if (what === 'hot') this.hot = this.c.ember.hot; else this.recruit(this.c.ember.call(this.units.length)); this.events.push({ k: what === 'hot' ? 'inferno' : 'call' }); return true;
  }
  later(x, z, r, d, deep = 0, ice = false) { if (this.bq.length < 60) this.bq.push({ x, z, r, d, deep, ice, w: .05 }); }
  bolt(from, n, d) {   // lightning that starts at a raider
    const pts = [[from.x, from.z]], seen = new Set([from]); let c = from; while (n-- > 0) { let b = null, bd = 3; for (const h of this.foes) if (!h.dead && !seen.has(h) && Math.abs(h.z - c.z) < bd) { const q = Math.hypot(h.x - c.x, h.z - c.z); if (q < bd) bd = q, b = h; } if (!b) break; seen.add(b); pts.push([b.x, b.z]); c = b; this.hurt(b, d, 'zap'); } if (pts.length > 1) this.events.push({ k: 'zap', pts });
  }
  // ---- squad
  recruit(n) { for (let i = 0; i < n; i++) { if (this.units.length >= this.c.maxUnits) { this.bonus++; continue; } this.units.push({ x: this.x + (this.rnd() - .5) * .3, z: .5, cd: this.rnd() / this.c.fire, ph: this.rnd() * 6.28, born: this.t }); } this.peak = Math.max(this.peak, this.units.length); }
  lose(i, raw) {
    if (this.shield > 0 && !raw) { this.shield--; if (this.perks.thorns && this.boss?.on) this.hitBoss(this.units.length * this.perks.thorns.boss, this.boss.x); if (this.perks.thorns) this.later(this.units[i].x, this.units[i].z - .8, this.perks.thorns.r, this.perks.thorns.d); this.events.push({ k: 'block', x: this.units[i].x, z: this.units[i].z }); return; }
    const u = this.units[i]; this.units.splice(i, 1); this.lost++; this.events.push({ k: 'lost', x: u.x, z: u.z });
    if (!this.units.length && this.state === 'run') { this.state = 'lose'; this.events.push({ k: 'lose' }); }
  }
  dash(dir) {   // a short burst sideways that nothing can hit
    if (this.dashCd > 0 || this.state !== 'run' || !dir) return false; const D = this.c.dash;
    const C = this.perks.comet; this.dashCd = D.cool * (C ? C.cool : 1); this.inv = D.safe; if (C) for (let q = 0; q < 3; q++) this.later(this.x + Math.sign(dir) * q * 1.5, -1.6 - q * .3, C.r, C.d * (1 + .1 * this.L)); this.tx = Math.max(-this.c.edge, Math.min(this.c.edge, this.x + Math.sign(dir) * D.reach)); this.events.push({ k: 'dash', dir: Math.sign(dir) }); return true;
  }
  escape() {   // which way is out of the current danger?
    const l = [...(this.boss?.warns || []), ...this.haz].filter(w => w.t >= 0 && Math.abs(w.x - this.x) < w.r + 1.2), w = l.sort((a, b) => b.t - a.t)[0]; if (!w) return Math.sign(this.tx - this.x) || (this.x > 0 ? -1 : 1);
    const L = w.x - w.r > -3, Rr = w.x + w.r < 3; return L && Rr ? (this.x < w.x ? -1 : 1) : L ? -1 : 1;
  }
  cut(n, raw) { for (n = Math.min(n, this.units.length); n-- > 0;) this.lose(this.units.length - 1, raw); }
  near(f, n) { while (n-- > 0 && this.units.length) { let b = 0, bd = 1e9; this.units.forEach((u, j) => { const d = (u.x - f.x) ** 2 + (u.z - f.z) ** 2; if (d < bd) bd = d, b = j; }); this.lose(b); } }
  kill(f, power = 1, src, deep = 0) { if (f.dead) return; f.dead = true; this.kills++; const w = f.type === 'imp' ? this.c.imp.worth : 1; this.pay += w; if (this.state === 'run' && (power || f.type === 'imp')) this.count(); if (power && this.state === 'run') this.onKill(f, src, deep, w); if (power && this.state === 'run' && (this.rally += w) >= this.c.rally(this.units.length) * (this.perks.medic ? this.perks.medic.need : 1)) { this.rally = 0; this.recruit(1); this.events.push({ k: 'rally' }); } this.events.push({ k: 'kill', x: f.x, z: f.z, big: f.big, type: f.type, ph: f.ph, power }); if (f.type === 'bomber') this.boom(f.x, f.z, 1.7, 4);
    if (f.type === 'blob' && power) for (let i = 0; i < 3; i++) this.foe(f.x + (i - 1) * .55, f.z - this.rnd() * .5, 'mini'); }
  gift(t) { const w = ['ember', 'frenzy', 'men', 'wave'][t % 4]; return w === 'men' && this.units.length > this.c.maxUnits - 8 ? 'wave' : w; }
  count() {
    const S = this.c.spree; this.spree++; this.spreeT = Math.min(S.bar, (this.spree === 1 ? S.bar * .7 : this.spreeT) + 1 / (this.avg * S.need(this.tierS))); if (this.spree > this.bestSpree) this.bestSpree = this.spree; if (this.spree < this.goals[this.tierS]) return; const t = this.tierS++; let n = 0;
    const what = this.gift(t); if (what === 'ember') { const b = this.ember; if (this.hot <= 0) this.ember = Math.min(1, b + S.ember); if (b < 1 && this.ember >= 1) this.events.push({ k: 'full' }); }
    else if (what === 'frenzy') this.frenzy = S.frenzy; else if (what === 'men') { n = this.units.length; this.recruit(S.men(n)); n = this.units.length - n; } else for (let i = 0; i < 6; i++) this.later((i % 2 ? 1 : -1) * (i % 3) * 1.5, -4 - i * 1.9, 2.1, S.wave(this.L), 9);
    this.events.push({ k: 'spree', t, what, n, count: this.spree });
  }
  onKill(f, src, deep, w = 1) {
    const P = this.perks; if (this.hot <= 0) { const b = this.ember; this.ember = Math.min(1, b + (P.ember ? P.ember.more : 1) * (f.big ? 3 : w) / this.need); if (b < 1 && this.ember >= 1) this.events.push({ k: 'full' }); }
    if (P.chain && src === 'boom' && deep < P.chain.deep && this.luck() < P.chain.odds) this.later(f.x, f.z, P.chain.r, 1.5, deep + 1);
    if (P.shatter && f.cold > 0 && src !== 'ice') this.later(f.x, f.z, P.shatter.r, 1, 9, true);
    if (P.static && src !== 'zap' && ++this.kc >= P.static.every) { this.kc = 0; if (P.conduct && this.boss?.on) { this.events.push({ k: 'zap', pts: [[f.x, f.z], [this.boss.x, this.boss.z + .5]] }); this.hitBoss(this.units.length * P.conduct.boss, this.boss.x); if (this.state !== 'run') return; } this.bolt(f, P.static.jumps + (P.conduct ? P.conduct.more : 0), 2 + (P.conduct ? 2 : 0) + this.L * .3); }
    if (P.wall && ++this.kw >= P.wall.every) { this.kw = 0; if (this.shield < P.wall.max) { this.shield++; this.events.push({ k: 'guard' }); } }
  }
  hurt(f, d, src, deep) { if (f.dead) return; const P = this.perks; if (P.shatter && f.cold > 0) d *= P.shatter.mult; f.hp -= d; f.hit = 1; if (f.type !== 'ram') { if (P.chill && !src) f.cold = P.chill.cold; if (P.steam && src === 'boom') f.cold = P.steam.cold; if (src === 'ice') f.cold = 1.5; } if (f.hp <= .001) this.kill(f, 1, src, deep); }
  boom(x, z, r, d, quiet, deep = 0, ice) { if (!quiet) this.events.push({ k: ice ? 'nova' : 'boom', x, z, r }); for (const f of [...this.foes]) if (!f.dead && f.type !== 'bat' && Math.abs(f.z - z) < r && Math.hypot(f.x - x, f.z - z) < r) this.hurt(f, d, ice ? 'ice' : 'boom', deep); }
  grant(o) {
    const P = this.c.power, k = o.prize;
    if (o.arms) { if (k === 'better' || k === this.weapon) this.tier = Math.min(this.c.maxTier, this.tier + 1); else { this.weapon = k; } this.events.push({ k: 'prize', x: o.x, z: o.z, prize: this.weapon, arms: 1, tier: this.tier }); return; }
    if (k === 'rapid') this.rate *= P.rapid; else if (k === 'pierce') this.pierce++; else if (k === 'blast') this.blast = P.blast; else if (k === 'frost') this.frost = P.frost;
    else if (k === 'shield') this.shield += P.shield(o.p); else this.recruit(P.cage(o.p));
    this.events.push({ k: 'prize', x: o.x, z: o.z, prize: k, n: k === 'cage' ? P.cage(o.p) : 0 });
  }
  shoot(u, i, front, w) {
    const c = this.c, T = c.tier(this.tier), extra = this.pierce - c.pierce, wide = w.splash ? 1.7 : c.aim; let vx = 0, aim = null;
    for (let j = 0, o = front.length ? (i * 7) % Math.min(front.length, 8 + this.units.length) : 0; j < front.length; j++) { const f = front[(j + o) % front.length], dx = f.x + f.vx * .2 - u.x; if (w.splash && f.type === 'bat') continue; if (Math.abs(dx) < wide + (f.type === 'ram' ? 1 : 0)) { aim = f; vx = f.type === 'ram' ? 0 : dx * c.boltSpeed / Math.max(2, u.z - f.z); break; } }
    vx = Math.max(-6, Math.min(6, vx)); const base = { k: this.weapon, x: u.x, z: u.z - .5, z0: u.z, vx, d: w.d * T * (this.perks.veteran ? this.perks.veteran.d : 1), o: w.o * T * this.dmg * (this.perks.veteran ? this.perks.veteran.o : 1), range: w.range, p: 1, last: null, fire: this.blast > 0 || this.hot > 0 || (!!this.perks.sparks && ++this.sc % this.perks.sparks.every === 0) };
    this.events.push({ k: 'shot', w: this.weapon });
    if (w.fan) { const n = w.fan + (this.tier > 2 ? 2 : 0); for (let a = 0; a < n; a++) this.bolts.push({ ...base, d: Math.max(1, base.d), o: base.o * w.fan / n, vx: vx * .5 + (a - (n - 1) / 2) * 3.1 + (this.rnd() - .5), p: this.pierce, fire: base.fire && !a }); }
    else if (w.splash) {   // thrown in an arc: lands on a raider, or on the nearest thing in its lane
      let zt = aim && aim.z > -w.range ? aim.z + (aim.type === 'ram' ? 1 : -.4) : null, xt = aim ? aim.x : u.x, hit = null;
      for (const o of [...this.gates.filter(g => !g.done && g.kind !== 'div' && !(g.kind === 'mul' && g.lock <= 0)), ...this.crates]) if (o.z < -1 && o.z > -w.range && Math.abs(u.x - o.x) < (o.w ? o.w / 2 : 1.3) && (zt == null || (o.z > zt && (o.prize || zt < -11))) && (!hit || o.z > hit.z)) hit = o;
      if (hit) { zt = hit.z; xt = u.x; } else if ((zt == null || i % 3) && this.boss && this.boss.on && this.boss.z > -w.range && Math.abs(u.x - this.boss.x) < 2.6) { hit = this.boss; zt = hit.z + .4; xt = hit.x + (this.rnd() - .5) * 1.4; }
      if (zt == null) { u.cd = .12; return; } const t = .32 + -zt * .026; this.bolts.push({ ...base, lob: 0, T: t, x1: xt, zt: zt - u.z, zr: zt, x0: u.x, tgt: hit, r: w.splash + .15 * extra + .1 * (this.tier - 1) });
    } else this.bolts.push({ ...base, p: (w.through || 0) + this.pierce, chain: w.chain ? w.chain + extra + this.tier - 1 : 0, back: this.weapon === 'axe' ? 0 : null });
  }
  hitObj(o, pow, x) {
    o.hit = 1; this.events.push({ k: 'chip', x, z: o.z + .3, y: .8, obj: 1 });
    if (o.prize) { o.hp -= pow; if (o.hp <= 0 && !o.dead) { o.dead = true; this.grant(o); if (o.arms) for (const q of this.crates) if (q.arms && Math.abs(q.z - o.z) < .5) q.dead = true; } }
    else if (o.kind === 'mul') { if (o.lock > 0) { o.lock -= pow; if (o.lock <= 0) { o.lock = 0; this.events.push({ k: 'open', x: o.x, z: o.z }); } } }
    else if (o.v < o.cap) { o.acc += pow * this.c.gateGain(this.units.length); while (o.acc >= 1) { o.acc--; o.v++; if (o.v === 0) o.v = 1; if (o.v === 1) this.events.push({ k: 'turn', x: o.x, z: o.z }); this.events.push({ k: 'up', v: o.v }); } if (o.v > o.cap) o.v = o.cap; }
  }
  hitBoss(pow, x) { const B = this.boss; if (B.hp <= 0) return; B.hp -= pow * (B.stun > 0 ? this.c.boss.stunDamage : 1) * (this.perks.shatter ? this.perks.shatter.boss : 1); B.hit = 1; this.events.push({ k: 'chip', x, z: B.z + .8, y: 1.6, boss: 1 }); if (B.hp <= 0) { this.state = 'win'; B.warns = []; this.haz = []; this.events.push({ k: 'win', x: B.x, z: B.z }); for (const f of [...this.foes]) if (!f.dead) this.kill(f, 0); } }
  // An attack is a queue of beats. The next warning only shows once the last strike has landed,
  // so there is never more than one thing to dodge, and every beat leaves a gap wider than the squad.
  attack(rage) {
    const B = this.boss, b = this.c.boss, L = this.L, T = b.warn(L), F = Math.min(T, b.follow), G = b.gap(L), S = this.c.storm, side = this.x > 0 ? 1 : -1; B.busy = true; B.hurt = 0; B.n++;
    const strike = (x, r, t) => B.warns.push({ x, r, t: 0, T: t, arm: x > B.x ? 1 : -1 }), beat = (wait, go) => B.q.push({ wait, go: () => { this.events.push({ k: 'warn' }); go(); } });
    const spots = [-2.6, 0, 2.6], other = g => { const o = spots.filter(x => x !== g && Math.abs(x - g) < 3); return o[Math.floor(this.rnd() * o.length)]; };
    const safe = (g, t) => { B.safe = { x: g, r: G, t: 0, T: t }; };
    const wall = (g, t) => { safe(g, t); for (const [p, q] of [[-4.75, g - G], [g + G, 4.75]]) if (q - p > .4) strike((p + q) / 2, (q - p) / 2, t); };
    const row = (g, t) => { safe(g, t); for (const d of [-1, 1]) for (let x = g + d * (G + S.radius); Math.abs(x) < 5.4; x += d * 2) this.hazard(x, S.radius, t, 0, 0, 1); B.sky = this.t + t; };
    if (B.kind === 'storm') {
      if (B.n % 2) { const n = 3 + (rage ? 1 : 0) + (L > 6 ? 1 : 0); for (let i = 0; i < n; i++) beat(i * .85, () => { this.hazard(this.x, S.radius, T, 0, 0, 1); B.sky = this.t + T; }); }   // chases you: keep moving
      else { let g = other(this.x > 1.3 ? 2.6 : this.x < -1.3 ? -2.6 : 0); beat(0, () => row(g, T)); if (rage) { const h = other(g); beat(T + .1, () => row(h, F)); } }
      return;
    }
    const k = rage ? this.pick(L < 3 ? ['sides', 'wall'] : ['sides', 'walls', 'walls']) : this.pick(L < 2 ? ['lane'] : ['lane', 'sides', 'wall']);
    if (k === 'lane') beat(0, () => strike(this.x, b.lane, T));
    else if (k === 'sides') { const half = (s, t) => strike(s * 2.5, 2.2, t); beat(0, () => half(side, T)); beat(T + .1, () => half(-side, F)); if (rage && L > 2) beat(T + F + .2, () => half(side, F)); }
    else { const g = other(this.x > 1.3 ? 2.6 : this.x < -1.3 ? -2.6 : 0); beat(0, () => wall(g, T)); if (k === 'walls') { const h = other(g); beat(T + .1, () => wall(h, F)); } }
  }
  hazard(x, r, T, n, wait = 0, big) { this.haz.push({ x: big ? x : Math.max(-4, Math.min(4, x)), r, T, t: -wait, n, big }); }
  step(dt) {
    if (this.choice) return;
    const c = this.c, E = this.events, L = this.L, run = this.state === 'run'; this.t += dt;
    const go = run ? this.speed * dt : 0; this.dist += go; this.hot = Math.max(0, this.hot - dt); this.frenzy = Math.max(0, this.frenzy - dt); if (this.spree && (this.spreeT -= dt) <= 0) { const n = this.spree; this.pay += n * this.tierS * this.c.spree.coins / .075; this.spree = this.tierS = 0; if (n >= this.goals[0]) this.events.push({ k: 'spreeEnd', n }); } for (const w of this.waves) { w.z += go; if (!w.told && w.z > -44) { w.told = true; this.events.push({ k: 'flood', n: w.n }); } } for (const o of this.chests) { o.z += go; if (o.open) o.open += dt; else if (run && o.z > -(this.form ? this.form.l : .5) - 1.1) { o.open = .001; this.events.push({ k: 'chest', z: o.z, last: !!o.last }); this.offer(); } }
    for (const q of this.bq) { q.z += go; q.w -= dt; } let nb = 0; for (const q of this.bq) if (q.w <= 0 && nb++ < 9) { q.done = 1; this.boom(q.x, q.z, q.r, q.d, false, q.deep, q.ice); } this.bq = this.bq.filter(q => !q.done);
    this.blast = Math.max(0, this.blast - dt); this.frost = Math.max(0, this.frost - dt);
    this.tx = Math.max(-c.edge, Math.min(c.edge, this.tx)); this.inv = Math.max(0, this.inv - dt); this.dashCd = Math.max(0, this.dashCd - dt); this.x += (this.tx - this.x) * Math.min(1, c.steer * (this.inv > 0 ? 1.8 : 1) * dt);
    // in a boss fight the squad closes up into a column, so even a big army fits through a gap
    { const B = this.boss, danger = B?.on && B.hp > 0 && (B.warns.length || B.safe || this.haz.some(h => h.big) || (B.busy && B.q.length)); if (danger && !this.close) this.events.push({ k: 'close' }); this.close = !!danger; this.tight += ((danger ? 1 : 0) - this.tight) * Math.min(1, (danger ? 6.5 : 2.6) * dt); }   // ranks close only while a strike is coming
    const U = this.units, R = radius(U.length), cold = this.frost > 0 ? .25 : 1, WP = c.weapons[this.weapon], k0 = this.tight, sx = 1 + (Math.min(1, c.boss.slim / R) - 1) * k0, sz = 1 + (Math.min(1.5, 1 / Math.min(1, c.boss.slim / R)) - 1) * k0, oz = -k0 * Math.max(0, R * sz - 2.6) * .55; this.form = { sx, sz, oz, w: R * sx, l: R * sz };
    const front = this.foes.filter(f => f.z < -.5 && f.z > -c.boltRange).sort((a, b) => b.z - a.z).slice(0, 110);
    this.pace = this.rate * (this.hot > 0 ? c.ember.rate : 1) * (this.frenzy > 0 ? c.spree.rate : 1) * (this.perks.revenge ? 1 + Math.min(this.perks.revenge.max, this.lost * this.perks.revenge.per) : 1);
    for (let i = 0; i < U.length; i++) {
      const u = U[i], r = .235 * Math.sqrt(i), a = i * 2.39996, gx = Math.max(-4.25, Math.min(4.25, this.x + Math.cos(a) * r * sx)), gz = oz + Math.sin(a) * r * sz, k = Math.min(1, 9 * dt);
      u.vx = (gx - u.x) * k / dt; u.x += (gx - u.x) * k; u.z += (gz - u.z) * k; u.cd -= dt * this.pace;
      if (u.cd <= 0 && run) { u.cd += 1 / (c.fire * WP.rate); if (this.bolts.length < 700) this.shoot(u, i, front, WP); }
    }
    // gates: the squad's middle decides which one it takes
    for (const g of this.gates) {
      g.z += go; g.hit = Math.max(0, g.hit - dt * 7);
      if (!g.done && g.z > -R * .5 - .1) { g.done = true; if (Math.abs(this.x - g.x) < Math.min(2.3, g.w / 2 + .25)) {
        g.took = this.t; const n = U.length; let v = g.v || 0;
        if (g.kind === 'mul') { if (g.lock > 0) { v = -Math.ceil(n * .3); this.cut(-v, 1); E.push({ k: 'crash', x: g.x, z: g.z }); } else { v = n; this.recruit(n); } }
        else if (g.kind === 'div') { v = -Math.floor(n / 2); this.cut(-v, 1); } else if (v > 0) { v = Math.max(1, Math.round(v * (this.perks.recruit ? this.perks.recruit.gain : 1) * (this.perks.veteran ? this.perks.veteran.gates : 1))); this.recruit(v); } else this.cut(-v, 1);
        E.push({ k: 'gate', x: g.x, v }); } }
    }
    this.gates = this.gates.filter(g => g.z < 6 && !(g.took && this.t - g.took > .25));
    for (const w of this.crates) { w.z += go; w.hit = Math.max(0, w.hit - dt * 7); if (w.z > -R - .5 && w.z < 1 && Math.abs(this.x - w.x) < 1 + R * .8) { w.dead = true; E.push({ k: 'crash', x: w.x, z: w.z }); this.cut(Math.min(Math.ceil(2 + w.p * .3 * w.hp / w.max), Math.ceil(U.length * .35))); } }
    this.crates = this.crates.filter(w => !w.dead && w.z < 7);
    const F = this.foes, grid = this.grid = new Map(), drums = F.filter(f => f.type === 'drummer' && f.z > -34);
    for (const f of F) {
      f.z += go; f.hit = Math.max(0, f.hit - dt * 7); f.vx = 0; f.run = 0; if (f.cold > 0) f.cold -= dt; const rn = f.type === 'runner';
      if (f.z > -c.wake) {
        const v = this.march * cold * (f.cold > 0 ? .5 : 1) * (drums.some(q => Math.abs(q.z - f.z) < c.drum) ? 1.5 : 1) * (rn ? 2.7 : f.type === 'imp' ? c.imp.speed : f.type === 'bat' ? 2.1 : f.type === 'ram' ? 1.9 : f.type === 'mini' ? 1.35 : f.big ? .8 : f.type === 'shield' ? 1.05 : 1); f.run = 1; f.z += v * dt;
        if (f.type === 'archer' && f.z > -25 && f.z < -4 && run) { f.cd = (f.cd ?? .6 + f.ph * .3) - dt * cold; if (f.cd <= 0) { f.cd = c.archer.every; f.shot = this.t; this.hazard(this.x + (this.rnd() - .5) * 2, c.archer.radius, c.archer.warn, c.archer.kill); E.push({ k: 'loose', x: f.x, z: f.z, to: this.haz.at(-1).x, T: c.archer.warn }); } }
        if (f.type === 'bat') { const wv = Math.cos(this.t * 3.1 + f.ph) * 2.6 * cold; f.vx = wv; f.x = Math.max(-4.3, Math.min(4.3, f.x + wv * dt)); }
        if (f.type !== 'ram' && f.z > (rn ? -20 : -10)) { const want = this.x + f.ox * (1.2 + R * 1.5), m = c.chase * cold * (f.z > -5 || rn ? 1 : .45) * dt; f.vx = Math.max(-m, Math.min(m, want - f.x)); f.x += f.vx; f.vx /= dt; if (f.z > R * .6) f.z -= (go + v * dt) * .75; }
        if (f.z > oz - R * sz - .25 && U.length && Math.hypot((f.x - this.x) / sx, (f.z - oz) / sz) < R + (HALF[f.type] || .22) / sx) { if (this.inv > 0) { this.kill(f, 1); continue; } if (f.type === 'imp') { this.kill(f, 0); this.nib += c.imp.bite; if (this.nib >= 1) { this.nib--; this.near(f, 1); } continue; } const bite = f.type === 'ram' ? Math.ceil(U.length * .3) + 1 : f.type === 'drummer' ? 2 : f.big ? 4 : f.type === 'bomber' ? 6 : f.type === 'shield' ? 2 : 1; this.kill(f, 0); this.near(f, bite); continue; }
      }
      if (f.z > 5) f.gone = true;
      if (f.z > -30) { for (let o = f.type === 'ram' ? -1 : 0; o <= (f.type === 'ram' ? 1 : 0); o += .5) { const key = Math.floor((f.x + o) / .5) * 1000 + Math.floor(f.z / .5), l = grid.get(key); l ? l.push(f) : grid.set(key, [f]); } }
    }
    for (const h of this.haz) if ((h.t += dt) >= h.T) { h.done = true; const l = U.map((u, i) => i).filter(i => Math.hypot(U[i].x - h.x, U[i].z) < h.r), n = this.inv > 0 ? 0 : Math.min(l.length, h.big ? Math.ceil(U.length * c.storm.kill) : h.n); if (n && h.big && this.boss) this.boss.hurt += n; E.push({ k: 'land', x: h.x, n, big: h.big, r: h.r }); for (let i = 0; i < n; i++) this.lose(l[l.length - 1 - i]); }
    this.haz = this.haz.filter(h => !h.done);
    for (const q of this.burn) { q.z += go; q.t -= dt; if ((q.w -= dt) <= 0) { q.w = .3; this.boom(q.x, q.z, q.r, .6, true); } } this.burn = this.burn.filter(q => q.t > 0);
    const B = this.boss, b = c.boss;
    if (!B && this.dist > this.end - 60) this.boss = { z: this.dist - this.end, x: .3, hp: this.bossHp, max: this.bossHp, cd: 1.8, kind: L % 2 ? 'fire' : 'storm', hit: 0, warns: [], q: [], stun: 0, hurt: 0, busy: false, n: 0 };
    if (B) {
      B.hit = Math.max(0, B.hit - dt * 8);
      if (B.hp > 0 && run) {
        const rage = B.hp < B.max * .5; if (rage && !B.rage) { B.rage = true; E.push({ k: 'rage' }); }
        B.z += go; if (B.z > -b.stop) { if (!B.on) { B.on = true; E.push({ k: 'boss' }); } this.speed = Math.max(0, this.speed - dt * 4); if (this.speed === 0) B.z += b.creep * dt; }
        if (B.on) {
          B.x += Math.max(-.5 * dt, Math.min(.5 * dt, this.x * .5 - B.x));
          B.stun = Math.max(0, B.stun - dt);
          for (B.due = (B.due || 0) + c.reserve(c.expect(c.steps(L), L), L) * dt; B.due >= 1; B.due--) { const s = this.rnd() < .5 ? -1 : 1; this.foe(s * (1.9 + this.rnd() * 2), B.z - 2 - this.rnd() * 3, rage && L > 2 && this.rnd() < .12 ? (B.kind === 'storm' ? 'bat' : 'runner') : 'grunt'); }
          if (!B.busy) { if (B.stun <= 0 && (B.cd -= dt) <= 0) this.attack(rage); }
          else {
            for (const q of B.q) if ((q.wait -= dt) <= 0) { q.go(); q.done = true; } B.q = B.q.filter(q => !q.done);
            for (const w of B.warns) if ((w.t += dt) >= w.T) {
              w.done = true; const h = U.map((u, i) => i).filter(i => Math.abs(U[i].x - w.x) < w.r), n = this.inv > 0 ? 0 : Math.min(h.length, Math.ceil(U.length * b.kill)); B.hurt += n; E.push({ k: 'slam', x: w.x, r: w.r, n }); for (let i = 0; i < n; i++) this.lose(h[h.length - 1 - i]); B.slam = this.t; }
            B.warns = B.warns.filter(w => !w.done); if (B.safe && (B.safe.t += dt) >= B.safe.T) B.safe = null;
            if (!B.q.length && !B.warns.length && !this.haz.some(h => h.big)) {   // the whole attack is over
              B.busy = false; B.cd = b.rest(L) * (rage ? b.rageRest : 1) * (this.perks.steam ? this.perks.steam.boss : 1); if (!B.hurt) { B.stun = b.stun; E.push({ k: 'perfect', x: B.x, z: B.z }); }
              for (let i = 0; i < 2 + (L >> 1); i++) this.foe(B.x + (this.rnd() - .5) * 6, B.z - 1 - this.rnd() * 2, rage && L > 2 && i % 3 === 0 ? (B.kind === 'storm' ? 'bat' : 'runner') : 'grunt'); }
          }
          if (B.z > -2.4) while (U.length) this.lose(0, 1);
        }
      }
    }
    for (const a of this.bolts) {
      if (a.lob != null) {   // flasks ignore everything until they land
        a.lob += dt; const q = Math.min(1, a.lob / a.T); a.x = a.x0 + (a.x1 - a.x0) * q; if (a.tgt && a.tgt.z != null) a.zr = a.tgt.z; else a.zr += go; a.z = a.z0 + (a.zr - a.z0) * q; a.y = .6 + Math.sin(q * Math.PI) * (1.6 + a.T * 1.8);
        if (q < 1) continue; a.dead = true; const o = a.tgt;
        if (o === B && B) this.hitBoss(a.o, a.x); else if (o && !o.dead && !o.done) this.hitObj(o, a.o, a.x);
        this.boom(a.x, a.z, a.r + (a.fire ? .5 : 0), a.d); if (!o && this.burn.length < 26) this.burn.push({ x: a.x, z: a.z, r: a.r * .85, t: 1.8, w: .3 }); continue;
      }
      const z1 = a.z, dir = a.back ? 1 : -1, v = c.boltSpeed * (a.k === 'axe' ? .62 : a.k === 'lance' ? 1.15 : 1); a.z += dir * v * dt; a.x += a.vx * dt; let stop = null; const lo = Math.min(z1, a.z), hi = Math.max(z1, a.z);
      if (!a.back) {
        for (const g of this.gates) if (!g.done && g.kind !== 'div' && !(g.kind === 'mul' && g.lock <= 0) && a.z < g.z && z1 > g.z - .3 && Math.abs(a.x - g.x) < g.w / 2) if (!stop || g.z > stop.z) stop = g;
        for (const w of this.crates) if (!w.dead && a.z < w.z + .6 && z1 > w.z - .6 && Math.abs(a.x - w.x) < 1.05) if (!stop || w.z > stop.z) stop = w;
      }
      const gx = Math.floor(a.x / .5), zEnd = stop ? stop.z : lo;
      scan: for (let gz = Math.floor(hi / .5); gz >= Math.floor(zEnd / .5) - 1; gz--) for (let q = -1; q < 2; q++) { const l = grid.get((gx + q) * 1000 + gz); if (!l) continue;
        for (const f of l) if (!f.dead && f !== a.last && Math.abs(f.x - a.x) < (HALF[f.type] || .27) + (a.k === 'axe' ? .16 : 0) && f.z <= hi + .3 && f.z >= zEnd - .1) {
          const shielded = f.type === 'shield' && a.k !== 'lance' && !a.back; this.hurt(f, f.type === 'ram' ? a.o : a.d); if (!f.dead) E.push({ k: 'chip', x: a.x, z: f.z + (f.type === 'ram' ? .6 : 0), y: f.type === 'bat' ? 1.3 : 0, shield: shielded || f.type === 'ram' });
          if (a.fire) { this.boom(f.x, f.z, .85, 1); a.fire = false; }
          if (a.chain) { let from = f, seen = new Set([f]); const pts = [[a.x, a.z + 1.6], [f.x, f.z]]; for (let n = a.chain; n > 0; n--) { let best = null, bd = 2.1; const cx = Math.floor(from.x / .5), cz = Math.floor(from.z / .5); for (let ix = -4; ix < 5; ix++) for (let iz = -4; iz < 5; iz++) { const g2 = grid.get((cx + ix) * 1000 + cz + iz); if (g2) for (const h of g2) if (!h.dead && !seen.has(h)) { const dd = Math.hypot(h.x - from.x, h.z - from.z); if (dd < bd && dd > .25) bd = dd, best = h; } } if (!best) break; seen.add(best); this.hurt(best, best.type === 'ram' ? a.o * .5 : a.d); pts.push([best.x, best.z]); from = best; } E.push({ k: 'zap', pts }); }
          a.last = f; if (this.perks.bounce && !a.rc) { a.rc = 1; let bq = null, bd = this.perks.bounce.reach; for (const h of front) if (!h.dead && h !== f && h.z < f.z + .2) { const q = Math.hypot(h.x - f.x, h.z - f.z); if (q < bd && q > .2) bd = q, bq = h; } if (bq) { a.p++; const vz = c.boltSpeed; a.vx = Math.max(-24, Math.min(24, (bq.x - a.x) * vz / Math.max(.3, f.z - bq.z))); } } if (f.type === 'imp' && Math.random() < c.imp.through) a.p++; if (--a.p <= 0 || shielded || f.type === 'ram') { if (a.k === 'axe' && !a.back) { a.back = 1; a.p = c.weapons.axe.through + this.pierce; a.z = f.z + .1; } else a.dead = true; break scan; } } }
      if (a.dead || a.back) { if (a.back && a.z > -.4) a.dead = true; continue; }
      if (stop) { a.dead = true; this.hitObj(stop, a.o * (a.fire ? this.heat : 1), a.x); continue; }
      if (B && B.hp > 0 && a.z < B.z + .6 && Math.abs(a.x - B.x) < 1.6) { a.dead = true; this.hitBoss(a.o * (a.fire ? this.heat : 1), a.x); if (a.chain) E.push({ k: 'zap', pts: [[a.x, a.z + 2], [B.x, B.z + .5]] }); continue; }
      if (a.z < a.z0 - a.range) { if (a.k === 'axe') { a.back = 1; a.last = null; a.p = c.weapons.axe.through + this.pierce; a.vx = -a.vx; } else a.dead = true; }
    }
    this.crates = this.crates.filter(w => !w.dead); this.bolts = this.bolts.filter(a => !a.dead); this.foes = this.foes.filter(f => !f.dead && !f.gone);
  }
  progress() { return Math.min(1, this.dist / (this.end - this.c.boss.stop)); }
  stars() { const n = this.units.length, p = this.c.expect(this.c.steps(this.L), this.L); return this.state !== 'win' ? 0 : n > p * .75 ? 3 : n > p * .35 ? 2 : 1; }
  coins() { return Math.round((this.pay * .075 + (this.state === 'win' ? 25 + 15 * this.L + this.units.length * .8 + this.bonus * .5 : 0)) * (1 + .15 * (this.up.coin || 0))); }
}
export const price = (k, lv) => Math.round(CFG.upgrades[k].cost * CFG.upgrades[k].grow ** lv / 5) * 5;
