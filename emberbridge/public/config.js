// All balance values live here. Distances are metres along the bridge, times are seconds.
export default {
  // three layouts for each level, chosen by test players so difficulty climbs smoothly; every try gets a different one
  seeds: [[1, 2, 3], [1, 2, 3], [2, 3, 4], [4, 11, 22], [1, 2, 3], [6, 7, 8], [1, 2, 3], [1, 5, 8], [2, 7, 18], [4, 7, 11], [1, 2, 3], [4, 5, 8]],
  steer: 11, edge: 3.9, lane: 2.3,
  scroll: L => Math.min(4.4, 3.35 + .07 * L),        // running speed by level
  march: L => Math.min(2.2, 1.27 + .055 * L),         // how fast raiders come at you
  maxUnits: 160, fire: 2, pierce: 1, boltSpeed: 27, boltRange: 25, aim: 1.15, chase: 3.6, wake: 30,
  // what the level expects your squad to be at step i: hordes, crates and the boss are sized from this
  expect: (i, L) => 2 + 3 * i ** Math.min(1.34, 1.17 + .025 * L) + .25 * (L - 1),
  // cards and the ember make you strong, so the pressure climbs inside every level: q = how far along, 0 to 1
  press: 1.45, more: (L, q, C) => 1 + C.press * (.75 + .085 * Math.min(L, 14)) * q ** 1.25,
  tough: (L, q) => L < 3 ? 0 : Math.max(0, Math.min(.9, (q - .72 + .05 * L) * 1.1)),   // share of raiders in heavy armour (two hits)
  horde: (p, L) => Math.round((1.3 - .035 * Math.min(L, 12)) * p ** 1.2 * Math.min(1, .45 + p / 32)),
  // the stream: raiders between the big hordes, so there is always something coming (per metre of bridge)
  stream: (p, L) => Math.min(6, (p < 10 ? .045 : .078) * p * (1 + .012 * L)),
  rally: n => Math.round(6 + n * .62),                 // kills that earn one new soldier
  // reinforcements per second in a boss fight
  reserve: (p, L) => Math.min(18, 2.5 + p * .115),
  crateHp: (p, L) => Math.round(p * (3.4 + .22 * L)),
  lockHp: (p, L) => Math.round(p * (5 + .3 * L)),
  gateGain: n => .62 / (1 + n / 7),                  // gate points per hit: big squads need more hits per point
  steps: L => Math.min(18, 10 + L),
  hp: { grunt: 1, heavy: L => 9 + 2 * L, shield: L => 4 + Math.floor(L / 2), runner: 1, bomber: 2, bat: 1, blob: L => 3 + Math.floor(L / 2), mini: 1, archer: 2, drummer: L => 5 + L, ram: 1 },
  ramHp: (p, L) => Math.round(p * (2.6 + .12 * L)),
  archer: { every: 3.4, warn: 1.35, radius: .95, kill: 3 }, drum: 5, storm: { radius: 1.25, kill: .3 },
  // rate = shots compared with the crossbow, d = damage to raiders, o = damage to gates, crates and bosses
  weapons: {
    bow: { rate: 1, d: 1, o: 1, range: 25 },
    scatter: { rate: .7, d: 1, o: .55, range: 15, fan: 3 },          // wide and short: melts crowds up close
    lance: { rate: .32, d: 5, o: 3.3, range: 30, through: 6 },        // slow, goes through a whole line, shields too
    axe: { rate: .42, d: 1.5, o: 2.4, range: 15, through: 4 },        // flies out and comes back
    flask: { rate: .5, d: 2, o: 2.3, range: 21, splash: 1.25 },       // thrown over the front row, leaves fire behind
    storm: { rate: .52, d: 1, o: 1.9, range: 22, chain: 3 },          // jumps from raider to raider
  },
  tier: t => 1 + .35 * (t - 1), maxTier: 4,
  weaponFrom: { scatter: 1, lance: 1, axe: 2, flask: 3, storm: 4 },   // level where each weapon joins
  enemyFrom: { bat: 2, blob: 3, archer: 4, drummer: 5, ram: 3 },      // level where each raider joins
  rackHp: (p, L) => Math.round(p * (2.1 + .1 * L)),
  power: { rapid: 1.25, blast: 9, frost: 6, shield: p => Math.ceil(4 + p * .35), cage: p => Math.ceil(3 + p * .3) },
  // boss attacks: one warning at a time, a safe spot always exists, and a clean dodge stuns him
  boss: { share: .7, hp: (p, L) => Math.round(p * Math.min(72, 34 + 3.2 * L)), stop: 15, creep: .3, warn: L => Math.max(1.05, 1.45 - .04 * L), follow: .95, rest: L => Math.max(1.2, 2.1 - .07 * L), rageRest: .8,
    lane: 1.55, gap: L => Math.max(1.95, 2.25 - .03 * L), kill: .35, stun: 2.3, stunDamage: 2, slim: 1.5 },
  // cards: supply chests stand on the bridge, in plain sight. Reach one and you keep one of three cards for this level. after = only offered once you own one of these, because it builds on them
  picks: L => L === 1 ? [.4, .97] : L === 2 ? [.22, .6, .97] : [.13, .4, .68, .97],
  perks: {
    sparks:   { tag: 'fire',  from: 1, every: 4 },            // every 4th shot explodes
    chain:    { tag: 'fire',  from: 1, after: ['sparks', 'ember', 'comet', 'thorns'], odds: .85, deep: 4, r: 1.1, boss: 2.6 },   // killed by an explosion? explodes too
    steam:    { tag: 'frost', from: 3, after: ['sparks', 'chain', 'ember', 'comet', 'thorns'], cold: 2.6, boss: 1.7 },                     // explosions slow what survives
    chill:    { tag: 'frost', from: 1, cold: 1.5 },           // hits slow raiders
    shatter:  { tag: 'frost', from: 2, after: ['chill', 'steam'], mult: 2.5, r: 1.2, boss: 1.4 },              // slowed raiders take double and burst
    static:   { tag: 'storm', from: 1, every: 9, jumps: 4 },  // every 9th kill calls lightning
    conduct:  { tag: 'storm', from: 3, after: ['static'], more: 5, boss: 1.3 },                      // lightning jumps further and hits harder
    bounce:   { tag: 'storm', from: 2, reach: 2.6 },          // shots bounce to a second raider
    medic:    { tag: 'squad', from: 1, need: .6 },            // fewer kills per new soldier
    recruit:  { tag: 'squad', from: 1, gain: 1.5 },           // blue gates give more
    revenge:  { tag: 'squad', from: 2, per: .035, max: .7 },  // every loss makes the rest shoot faster
    veteran:  { tag: 'squad', from: 4, d: 2, o: 1.6, gates: .5 },                       // hits twice as hard, gates give half
    wall:     { tag: 'guard', from: 1, every: 14, max: 14 },  // kills build a shield
    thorns:   { tag: 'guard', from: 2, after: ['wall'], r: 1.8, d: 5, boss: .6 },                 // a blocked hit explodes
    comet:    { tag: 'guard', from: 3, cool: .5, r: 1.9, d: 5 },                 // the dash leaves a blast
    ember:    { tag: 'fire',  from: 2, more: 1.5 },           // the ember fills faster
  },
  // monsters: small, weak and with hundreds at once. bite = soldiers lost per monster that gets through, worth = part of a normal kill for meters and coins
  imp: { with: L => Math.min(1, .75 + .03 * L), flood: (p, L) => Math.round(Math.min(300, 60 + p * (2.6 + .05 * L))), bite: .4, worth: .22, through: .7, speed: 1.12 },
  // killing spree: every kill adds a little time to a bar that keeps draining. Each step drains faster: need = kills per second to keep it alive, as a share of the level's average
  spree: { steps: [30, 80, 150, 240, 350, 480, 630, 800], big: avg => Math.max(1, (avg / 32) ** .8), need: t => .5 + .16 * t, bar: 1.5, ember: .2, frenzy: 3.5, rate: 1.4, men: n => Math.ceil(2 + n * .06), wave: L => 3 + .4 * L, coins: .003 },
  // the ember: kills fill it, and a full one pays for ONE of two things
  ember: { need: (n, L) => 34 + 1.5 * n + 5 * L, hot: 5, rate: 1.9, call: n => Math.ceil(4 + n * .2) },
  dash: { reach: 3.2, safe: .45, cool: 2.4 },            // flick sideways: nothing can hurt you while it lasts
  upgrades: {
    squad: { name: 'Recruits', note: '+1 soldier at the start', cost: 60, grow: 1.5, max: 15 },
    fire: { name: 'Quick hands', note: '+6% shooting speed', cost: 70, grow: 1.5, max: 15 },
    dmg: { name: 'Steel tips', note: '+12% damage to gates, crates and bosses', cost: 70, grow: 1.5, max: 15 },
    coin: { name: 'Bounty', note: '+15% coins', cost: 80, grow: 1.6, max: 10 },
  },
};
