// Rules of the run: lanes, jumping, platforms, chase and power-ups. No drawing here, so it can be tested on its own.
export const LANE = 2.1, G = 30, JUMP = 11.2, SPRING = 16.2, PAD = 17.5, FLY = 4.7;
export const SIZE = { carA: [3.5, 1.3], carB: [3.5, 1.3], carC: [3.5, 1.3], busA: [9, 2.32], busB: [9, 2.32], ramp: [3.8, 2.3], barrier: [.5, .85], highbar: [.3, 2.4], bins: [.8, .9], pad: [1.2, .3], fiets: [1.9, 1.5] };
// Twelve levels, each adding one new thing. g = metres, t = place, v = starting speed, k = pieces of street, c = coins for the second star.
const K = ['low1', 'cars'];
export const LEVELS = [
  { g: 380, t: 0, v: 8.2, k: [...K, 'coins'], c: 45 }, { g: 460, t: 0, v: 8.5, k: [...K, 'low3'], c: 55 }, { g: 520, t: 0, v: 8.8, k: [...K, 'low3', 'bar1', 'gok'], c: 75 },
  { g: 580, t: 1, v: 9.1, k: [...K, 'low3', 'bar1', 'roof'], c: 75 }, { g: 650, t: 1, v: 9.4, k: ['low1', 'low3', 'bar3', 'roof', 'fiets', 'gok'], c: 70 }, { g: 720, t: 1, v: 9.8, k: ['low1', 'bar1', 'fiets', 'padbus', 'zigzag'], c: 80 },
  { g: 790, t: 2, v: 10.2, k: ['roof', 'roofs', 'low3', 'padbus', 'cars'], c: 115 }, { g: 860, t: 2, v: 10.6, k: ['mix', 'fiets', 'bar3', 'roofs', 'alley', 'gok'], c: 100 }, { g: 960, t: 2, v: 11, k: ['zigzag', 'mix', 'padbus', 'roofs', 'fiets'], c: 110 },
  { g: 1060, t: 3, v: 11.6, k: ['mix', 'zigzag', 'alley', 'bar3', 'roofs', 'fiets', 'gok'], c: 105 }, { g: 1150, t: 3, v: 12.3, k: ['mix', 'zigzag', 'alley', 'roofs', 'padbus', 'low3'], c: 130 }, { g: 1320, t: 3, v: 13, k: ['mix', 'zigzag', 'alley', 'roofs', 'padbus', 'bar3', 'fiets', 'low3', 'gok'], c: 115 },
];
// All balance numbers of the money bag in one place. Coins go into the bag; only the piggy bank multiplies and keeps it safe. The finish line pays the bare coins.
export const RULES = {
  first: 5, every: 11.5,   // seconds of street before the first gate, and between two gates
  read: 6.5,             // seconds from seeing the question to reaching the gate; the street is empty then
  max: 5,                // highest multiplier: a right answer adds one, a bump takes one away
  keep: .5,              // part of the bag you keep after a wrong answer
  piggy: 2,              // small extra for every visit to the piggy bank
  gem: 5, right: 25,     // coins in a gem; points for the score list per right answer
};
export const DAY = 1000;   // metres in the street of the day
export const POWER = { fly: 7, spring: 11, magnet: 12, turbo: 6 };
export class Sim {
  constructor(seed = 1, level = 0, up = {}, extra = {}) {
    // extra: boosts bought for this one level, and the pet that runs along
    const boost = extra.boost || []; this.pet = extra.pet || ''; this.shield = boost.includes('shield') ? 1 : 0; this.double = boost.includes('double'); this.tick10 = 0;
    this.level = level; this.L = level ? LEVELS[level - 1] : null; this.goal = this.L ? this.L.g : extra.goal || Infinity; this.len = {}; for (const k in POWER) this.len[k] = POWER[k] * (1 + .15 * (up[k] || 0)) * (this.pet === 'draak' ? 1.2 : 1); this.perfect = 0;
    this.s = seed; this.t = 0; this.dist = 0; this.lane = 0; this.x = 0; this.y = 0; this.vy = 0; this.roll = 0; this.coins = 0; this.ghost = 0; this.near = 6; this.slow = 0; this.caught = 0; this.state = 'run';
    this.p = { fly: 0, spring: 0, magnet: 0, turbo: 0 }; for (const k in this.p) if (boost.includes(k)) this.p[k] = this.len[k]; this.obs = []; this.money = []; this.items = []; this.events = []; this.next = 26; this.trick = 0; this.trickLen = 1; this.combo = 0; this.tricks = 0; this.bag = 0; this.safe = 0; this.mult = 1; this.rights = 0; this.banks = 0; this.gates = []; this.gate = null; this.nextGate = this.at(0) * RULES.first + 20; this.lastKind = ''; this.item = 70; this.buffer = 0; this.floor = 0; this.fill();
  }
  rnd() { this.s = (this.s * 1664525 + 1013904223) >>> 0; return this.s / 4294967296; }
  pick(a) { return a[Math.floor(this.rnd() * a.length)]; }
  at(d) { return this.L ? Math.min(16.5, this.L.v + d * .0025) : Math.min(16.5, 8.6 + d * .0032); }
  get speed() { return this.at(this.dist) * (this.gate ? .95 : this.p.turbo > 0 ? 1.5 : this.p.fly > 0 ? 1.2 : 1) * (this.slow > 0 ? .6 : 1); }
  // ---- the street is built from small hand-made pieces; every piece leaves a way through
  add(k, lane, d) { this.obs.push({ k, lane, x: lane * LANE, z: -(d + SIZE[k][0] / 2 - this.dist), len: SIZE[k][0], h: SIZE[k][1] }); }
  coin(lane, d, y = .7) { this.money.push({ x: lane * LANE, y, z: -(d - this.dist) }); }
  gem(lane, d, y = .8) { this.money.push({ x: lane * LANE, y, z: -(d - this.dist), g: 1 }); }
  row(lane, d, n, y = .7, gap = 1.5) { for (let i = 0; i < n; i++) this.coin(lane, d + i * gap, y); }
  arc(lane, d, len, top, n = 5, base = .7) { for (let i = 0; i < n; i++) { const q = i / (n - 1); this.coin(lane, d + (q - .5) * len, base + Math.sin(q * Math.PI) * top); } }
  fill() {
    while (this.next < this.dist + 120 && this.next < this.goal - 34) {
      const d = this.next, L = [-1, 0, 1].sort(() => this.rnd() - .5), [a, b, c] = L, v = this.at(d), car = () => this.pick(['carA', 'carB', 'carC']), bus = () => this.pick(['busA', 'busB']), low = () => this.pick(['barrier', 'bins']);
      // a gate: two lanes with an answer, one lane with the piggy bank. The street before it is empty, to read and to breathe.
      if (d >= this.nextGate && d + v * RULES.read + 14 < this.goal - 34) { const g = d + v * RULES.read + 4; this.gates.push({ z: -(g - this.dist), read: v * RULES.read, pig: a, ok: b, lanes: [a, b, c] }); this.row(this.pick([-1, 0, 1]), d + 5, 6); this.next = g + v * 1.8; this.nextGate = this.next + v * RULES.every; this.lastKind = ''; if (this.goal < Infinity) { const w = this.at(this.nextGate); this.gates.at(-1).last = this.nextGate + 30 + w * RULES.read + 14 >= this.goal - 34; } continue; }
      const kinds = this.L ? (d < 40 ? ['coins', 'low1'] : this.L.k) : d < 60 ? ['coins', 'low1'] : d < 160 ? ['low1', 'low3', 'cars', 'bar1', 'roof'] : ['low1', 'low3', 'cars', 'bar1', 'bar3', 'roof', 'roofs', 'mix', 'padbus', 'alley', 'zigzag', 'fiets', 'gok'];
      let k; do k = this.pick(kinds); while (k === this.lastKind); this.lastKind = k; let len = 0;
      if (k === 'coins') { this.row(a, d, 7); len = 9; }
      else if (k === 'low1') { this.add(low(), a, d + 3); this.add(car(), b, d + 2); this.arc(a, d + 3.3, v * .7, 1.5); len = 7; }
      else if (k === 'low3') { for (const l of L) this.add(l === a ? 'barrier' : low(), l, d + 3); this.arc(a, d + 3.3, v * .7, 1.5); len = 6; }
      else if (k === 'cars') { this.add(car(), a, d); this.add(car(), b, d + 1); this.row(c, d - 1, 5); len = 6; }
      else if (k === 'bar1') { this.add('highbar', a, d + 2); this.add(car(), b, d + 1); this.add(low(), c, d + 2); this.row(a, d, 4, .45, 1.3); len = 6; }
      else if (k === 'bar3') { for (const l of L) this.add('highbar', l, d + 2); this.row(a, d, 4, .45, 1.3); len = 5; }
      else if (k === 'mix') { this.add('highbar', a, d); this.add('barrier', a, d + v * .95); this.add(bus(), b, d); this.add(car(), c, d + 4); this.row(a, d + 3, 3); len = v * .95 + 4; }
      else if (k === 'roof') { this.add('ramp', a, d); this.add(bus(), a, d + 3.8); this.add(car(), b, d + 5); this.add(low(), c, d + 6); this.row(a, d + 5, 6, 3.05, 1.35); len = 14; }
      else if (k === 'roofs') { const g = v * .42; this.add('ramp', a, d); this.add(bus(), a, d + 3.8); this.add(bus(), a, d + 12.8 + g); this.add(bus(), b, d + 6); this.add('barrier', c, d + 5); this.add(car(), c, d + 16); this.row(a, d + 5, 5, 3.05); this.arc(a, d + 12.8 + g / 2, g + 2, 1.3, 5, 3.1); this.row(a, d + 15 + g, 4, 3.05); this.gem(a, d + 21 + g, 3.15); len = 24 + g; }
      else if (k === 'padbus') { this.add('pad', a, d); this.add(bus(), a, d + v * .55); this.add(bus(), b, d + 2); this.row(c, d + 2, 5); this.arc(a, d + v * .58, v * 1.05, 4.2, 9, .9); len = v * .55 + 10; }
      else if (k === 'alley') { this.add(bus(), a, d); this.add(bus(), c, d + .5); this.add(b === 0 ? 'barrier' : low(), b, d + 6); this.row(b, d, 3); this.arc(b, d + 6.3, v * .7, 1.5); len = 11; }
      // the gamble: gems between two obstacles right behind each other, or a calm lane with almost nothing
      else if (k === 'gok') { const g = v * .98; this.add('barrier', a, d + 2); this.add('highbar', a, d + 2 + g); this.gem(a, d + 2 + g * .62, .8); this.gem(a, d + 2 + g + 2.2, .8); this.gem(a, d + 2 + g + 4.4, .8); this.add(bus(), b, d); this.row(c, d + 4, 2, .7, 5); len = g + 7; }
      else if (k === 'fiets') { const g = 15; this.add('fiets', a, d + g); this.add('fiets', b, d + g + v * .75); this.row(c, d + 6, 4); this.row(a, d + g + 5, 4); len = g + v * .75 + 2; }
      else if (k === 'zigzag') { const g = v * .8; this.add(car(), a, d); this.add(car(), b, d); this.add(car(), c, d + 3.5 + g); this.add(car(), a, d + 3.5 + g); this.row(c, d, 3); this.row(b, d + 4 + g, 3); len = 8 + g; }
      if (d > this.item) { const kind = this.lastItem = this.pick(['fly', 'spring', 'magnet', 'turbo'].filter(q => q !== this.lastItem)); this.items.push({ k: kind, x: b * LANE, y: 1, z: -(d + len + 3 - this.dist) }); this.item = d + 95 + this.rnd() * 60; len += 4; }
      this.next = d + len + v * (.95 - Math.min(.25, d * .0001));
    }
  }
  // ---- controls
  move(dir) { if (this.state !== 'run') return; const l = Math.max(-1, Math.min(1, this.lane + dir)); if (l === this.lane) return; this.from = this.lane; this.lane = l; this.events.push({ k: 'move' }); }
  // in the air a second swipe up is a trick: one coin, and one more for every extra trick in the same jump
  jump() { if (this.state !== 'run') return; const h = this.y - this.floor, fly = this.p.fly > .8, left = fly ? .8 : (this.vy + Math.sqrt(Math.max(0, this.vy * this.vy + 2 * G * h))) / G;
    if ((fly || h > .35) && this.trick <= 0 && left > .3) { this.trick = this.trickLen = Math.min(.66, left * .94); this.combo++; const c = fly ? 0 : Math.min(3, this.combo) * (this.double ? 2 : 1); this.earn(c); this.tricks++; this.events.push({ k: 'trick', c }); return; }
    if (this.trick <= 0) this.buffer = .16; }
  slide() { if (this.state !== 'run' || this.p.fly > 0) return; this.roll = .62; if (this.y > this.floor + .1) this.vy = -17; this.events.push({ k: 'slide' }); }
  // ---- the money bag
  get last() { return !!this.gate && this.gate.last; }
  earn(n) { this.coins += n; this.bag += n; }
  bank(end) { const n = this.bag ? this.bag * (end ? 1 : this.mult) + (end ? 0 : RULES.piggy) : 0; this.safe += n; this.bag = 0; this.mult = 1; if (!end) { this.banks++; this.events.push({ k: 'bank', n }); } return n; }
  pass(g) {
    g.done = true; this.gate = null; const l = Math.round(this.x / LANE); g.took = l; if (l === g.pig) return this.bank();
    this.near = 0; if (l === g.ok) { this.mult = Math.min(RULES.max, this.mult + 1); this.rights++; this.events.push({ k: 'right', m: this.mult }); }
    else { const was = this.bag; this.bag = Math.floor(was * RULES.keep); this.mult = 1; this.ghost = Math.max(this.ghost, 1.2); this.events.push({ k: 'wrong', n: was - this.bag }); }
  }
  hit(o, side) {
    if (this.ghost > 0) return; if (side) this.lane = this.from; if (this.shield > 0) { this.shield--; this.ghost = 1.6; this.events.push({ k: 'shield' }); return; }
    this.trick = 0; const drop = this.mult > 1; if (drop) this.mult--; this.events.push({ k: 'hit', x: o.x, z: o.z, drop });
    if (this.near > 0 && this.t > 8) { this.state = 'caught'; this.caught++; const n = this.bag; this.bag = 0; this.mult = 1; this.events.push({ k: 'caught', n }); } else { this.near = Math.max(3, (this.pet === 'hond' ? 4 : 7) - this.caught); this.slow = .7; this.ghost = 1.5; }
  }
  release() { this.state = 'run'; this.near = 0; this.ghost = 2.4; this.slow = 0; this.y = Math.max(0, this.y); }
  step(dt) {
    if (this.state !== 'run') return; this.t += dt; const go = this.speed * dt, P = this.p; this.dist += go;
    for (const k in P) if (P[k] > 0) { P[k] -= dt; if (P[k] <= 0) { P[k] = 0; if (k === 'fly' || k === 'turbo') this.ghost = Math.max(this.ghost, 1.6); this.events.push({ k: 'end', p: k }); } }
    this.ghost = Math.max(0, this.ghost - dt); this.near = Math.max(0, this.near - dt); this.slow = Math.max(0, this.slow - dt); this.roll = Math.max(0, this.roll - dt); this.buffer -= dt; this.trick = Math.max(0, this.trick - dt);
    for (const l of [this.obs, this.money, this.items]) for (const o of l) o.z += go; for (const o of this.obs) if (o.k === 'fiets' && o.z > -46) o.z += 3.4 * dt;
    if (this.dist >= this.goal) { this.state = 'won'; this.bank(true); this.events.push({ k: 'won' }); return; }
    for (const g of this.gates) { g.z += go; if (!g.asked && g.z > -g.read) { g.asked = true; this.gate = g; this.events.push({ k: 'ask', g }); } if (!g.done && g.z >= -.3) this.pass(g); } this.gates = this.gates.filter(g => g.z < 9);
    this.obs = this.obs.filter(o => o.z - o.len / 2 < 9); this.money = this.money.filter(o => o.z < 4 && !o.got); this.items = this.items.filter(o => o.z < 4 && !o.got); this.fill();
    const tx = this.lane * LANE, px = this.x; this.x += Math.max(-13 * dt, Math.min(13 * dt, tx - this.x));
    // what is under her feet?
    let floor = 0; const free = P.turbo > 0 || P.fly > 0 || this.ghost > 0;
    for (const o of this.obs) {
      const dz = -o.z, half = o.len / 2; if (Math.abs(o.x - this.x) > 1.25 || dz > half + .3 || dz < -half - .15) continue;   // front of the object is at z + half
      if (o.k === 'ramp') { const q = Math.max(0, Math.min(1, (o.z + half) / o.len)); if (this.y > o.h * q - 1) floor = Math.max(floor, o.h * q); continue; }
      if (o.k === 'pad') { if (this.y < .5 && !o.used && P.fly <= 0) { o.used = true; this.vy = PAD; this.y = .5; this.events.push({ k: 'pad' }); } continue; }
      if (o.k === 'highbar') { if (!o.done && this.y < 2.1 && this.y + (this.roll > 0 ? .7 : 1.35) > 1.1 && Math.abs(o.x - this.x) < 1.1) { o.done = true; if (P.turbo > 0) this.smash(o); else if (!free) this.hit(o); } continue; }
      if (o.k === 'fiets' && this.y > 1.15) continue;
      if (this.y >= o.h - .42) { floor = Math.max(floor, o.h); continue; }
      if (o.done) continue;
      if (P.turbo > 0) { this.smash(o); continue; } if (free) continue;
      const side = Math.abs(px - tx) > .2 && this.from != null && dz < half - .6 && Math.abs(o.x - this.from * LANE) > .5; if (Math.abs(o.x - this.x) < (side ? 1.2 : 1.0)) { if (!side) o.done = true; this.hit(o, side); if (this.state !== 'run') return; }
    }
    if (P.fly > 0) { this.y += (FLY - this.y) * Math.min(1, 5 * dt); this.vy = 0; if (P.fly < this.len.fly - .7 && (this.sky = (this.sky || 0) + go) > 1.7) { this.sky = 0; if (Math.floor(this.dist / 22) !== this.skyD) { this.skyD = Math.floor(this.dist / 22); this.skyL = this.pick([-1, 0, 1]); } this.money.push({ x: this.skyL * LANE, y: FLY + .7, z: -34 }); } }
    else {
      const was = this.y > this.floor + .05; this.floor = floor; const ground = this.y <= floor + .02 && this.vy <= 0; this.coy = ground ? .1 : (this.coy || 0) - dt; if (ground) this.combo = 0;
      if (this.buffer > 0 && this.coy > 0) { this.vy = P.spring > 0 ? SPRING : JUMP; this.buffer = 0; this.coy = 0; this.roll = 0; this.y = Math.max(this.y, floor + .03); this.events.push({ k: 'jump', big: P.spring > 0 }); }
      if (!ground || this.vy > 0) { this.vy -= G * dt; this.y += this.vy * dt; } if (this.y <= floor && this.vy <= 0) { if (was && this.vy < -6) this.events.push({ k: 'land' }); this.y = floor; this.vy = 0; }
    }
    const cat = this.pet === 'kat', reach = P.magnet > 0 ? 9 : cat ? 3 : 0;
    for (const c of this.money) { if (reach && c.z > -reach && c.z < 2 && (P.magnet > 0 || (Math.abs(c.x - this.x) < 2.5 && Math.abs(c.y - this.y) < 2.4))) { const k = Math.min(1, 9 * dt); c.x += (this.x - c.x) * k; c.y += (this.y + .7 - c.y) * k; if (c.z < -1) c.z += 6 * dt; } if (Math.abs(c.z) < .75 && Math.abs(c.x - this.x) < .95 && c.y > this.y - .5 && c.y < this.y + 1.75) { c.got = true; this.earn((c.g ? RULES.gem : 1) * (this.double ? 2 : 1)); if (this.pet === 'eend' && ++this.tick10 % 10 === 0) this.earn(2); this.events.push({ k: c.g ? 'gem' : 'coin', x: c.x, y: c.y }); } }
    for (const i of this.items) if (Math.abs(i.z) < .8 && Math.abs(i.x - this.x) < 1.1 && this.y < 2.4) { i.got = true; P[i.k] = this.len[i.k]; this.events.push({ k: 'power', p: i.k }); }
  }
  smash(o) { o.done = o.gone = true; this.events.push({ k: 'smash', x: o.x, z: o.z, o: o.k }); this.obs = this.obs.filter(q => q !== o); }
}
