// All balance values live here. Distances are metres along the bridge, times are seconds.
export default {
  // hand-picked layout for each level, chosen by test players so difficulty climbs smoothly
  seeds: [60, 46, 35, 14, 33, 10, 9, 3, 12, 2, 35, 7],
  steer: 11, edge: 3.9, lane: 2.3,
  scroll: L => Math.min(4.4, 3.35 + .07 * L),        // running speed by level
  march: L => Math.min(2.2, 1.27 + .055 * L),         // how fast raiders come at you
  maxUnits: 160, fire: 2, pierce: 1, boltSpeed: 27, boltRange: 25, aim: 1.15, chase: 3.6, wake: 30,
  // what the level expects your squad to be at step i: hordes, crates and the boss are sized from this
  expect: (i, L) => 2 + 3 * i ** Math.min(1.34, 1.17 + .025 * L) + .25 * (L - 1),
  horde: (p, L) => Math.round((1.3 - .035 * Math.min(L, 12)) * p ** 1.2 * Math.min(1, .45 + p / 32)),
  // the stream: raiders between the big hordes, so there is always something coming (per metre of bridge)
  stream: (p, L) => Math.min(6, (p < 10 ? .045 : .078) * p * (1 + .012 * L)),
  rally: n => Math.round(6 + n * .42),                 // kills that earn one new soldier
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
  boss: { hp: (p, L) => Math.round(p * Math.min(72, 34 + 3.2 * L)), stop: 15, creep: .3, warn: L => Math.max(1.05, 1.45 - .04 * L), follow: .95, rest: L => Math.max(1.2, 2.1 - .07 * L), rageRest: .8,
    lane: 1.55, gap: L => Math.max(1.75, 2.05 - .03 * L), kill: .35, stun: 2.3, stunDamage: 2, slim: 1.2 },
  dash: { reach: 3.2, safe: .45, cool: 2.4 },            // flick sideways: nothing can hurt you while it lasts
  upgrades: {
    squad: { name: 'Recruits', note: '+1 soldier at the start', cost: 60, grow: 1.5, max: 15 },
    fire: { name: 'Quick hands', note: '+6% shooting speed', cost: 70, grow: 1.5, max: 15 },
    dmg: { name: 'Steel tips', note: '+12% damage to gates, crates and bosses', cost: 70, grow: 1.5, max: 15 },
    coin: { name: 'Bounty', note: '+15% coins', cost: 80, grow: 1.6, max: 10 },
  },
};
