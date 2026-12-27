// How the children move: running, tricks in the air, sliding and dancing. A pose is a set of joint angles; the drawing code blends between poses.
const { sin, cos, abs, max, min, PI, floor } = Math, S = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const JOINTS = ['y', 'rx', 'ry', 'rz', 'tx', 'ty', 'tz', 'hx', 'hy', 'hz', 'lLx', 'lLz', 'lRx', 'lRz', 'sL', 'sR', 'aLx', 'aLz', 'aRx', 'aRz', 'fL', 'fR'];
export const pose = o => { const p = {}; for (const k of JOINTS) p[k] = o[k] || 0; return p; };
// ---- on the ground
export const run = (ph, style = '') => {
  const s = sin(ph), c = cos(ph), p = { y: abs(c) * .1 - .03, tx: -.2, ty: s * .24, tz: c * .05, hx: .13, hy: -s * .16, lLx: s * 1.0 + .22, lRx: -s * 1.0 + .22, sL: -(.25 + 1.45 * max(0, c)), sR: -(.25 + 1.45 * max(0, -c)), aLx: -s * 1.05 + .05, aRx: s * 1.05 + .05, aLz: -.2, aRz: .2, fL: 1.45 - s * .3, fR: 1.45 + s * .3 };
  if (style === 'ninja') Object.assign(p, { tx: -.62, hx: .5, aLx: -1.25, aRx: -1.25, aLz: -.28, aRz: .28, fL: .1, fR: .1 }); if (style === 'dino') Object.assign(p, { aLx: .7, aRx: .7, fL: 1.5 + s * .3, fR: 1.5 - s * .3, tz: s * .16, aLz: 0, aRz: 0 });
  return pose(p);
};
export const stand = t => pose({ y: sin(t * 2.2) * .008, tx: .02, hy: sin(t * .7) * .22, hz: sin(t * .9) * .06, hx: sin(t * 1.3) * .04, lLz: -.07, lRz: .07, aLx: .08 + sin(t * 2.2) * .05, aRx: .08 - sin(t * 2.2) * .05, aLz: -.2, aRz: .2, fL: .35, fR: .35, tz: sin(t * 1.1) * .03 });
export const wave = t => { const p = stand(t); p.aRx = .1; p.aRz = 2.45; p.fR = 0; p.aRz += sin(t * 9) * .25; p.hz = -.14; return p; };
export const sorry = t => { const p = stand(t); return Object.assign(p, { hx: -.22, hy: sin(t * 1.6) * .12, aLx: 2.2, aRx: 2.2, aLz: -.5, aRz: .5, fL: .9, fR: .9 }); };
export const fly = (t, style) => { const f = sin(t * 5) * .1; return pose({ rx: -1.02, y: sin(t * 4) * .1, hx: .75, hy: sin(t * 1.4) * .2, lLx: -.12 + f, lRx: -.12 - f, sL: -.25 + f, sR: -.25 - f, ...(style === 'held' ? { aRx: 2.95, aLx: -.1, aLz: -.25, fL: .1 } : { aLx: 1.35, aRx: 1.35, aLz: -1.25 + f, aRz: 1.25 + f, fL: .15, fR: .15 }) }); };
// ---- jumps without a trick, a different one each time
export const JUMPS = [
  () => pose({ tx: -.15, lLx: 1.35, sL: -.35, lRx: -.75, sR: -.9, aLx: -.7, aRx: 2.3, aLz: -.5, aRz: .3, fL: .5, fR: .3 }),
  () => pose({ tx: .1, lLx: .2, lRx: .2, lLz: -.75, lRz: .75, sL: -.2, sR: -.2, aLz: -2.35, aRz: 2.35, hx: .15 }),
  () => pose({ tx: -.35, lLx: 1.6, lRx: 1.6, sL: -2.0, sR: -2.0, aLx: 1.1, aRx: 1.1, fL: 1.2, fR: 1.2 }),
];
// ---- tricks: q runs from 0 to 1. Whole turns go through 'spin' so they are never blended away.
const TUCK = { tx: -.5, lLx: 1.9, lRx: 1.9, sL: -2.2, sR: -2.2, aLx: 1.0, aRx: 1.0, fL: 1.3, fR: 1.3, hx: -.3 };
export const TRICKS = {
  salto: q => ({ p: pose(TUCK), rx: -2 * PI * S(.02, .95, q) }), achter: q => ({ p: pose(TUCK), rx: 2 * PI * S(.02, .95, q) }),
  schroef: q => ({ p: pose({ aLx: .5, aRx: .5, aLz: .35, aRz: -.35, fL: 1.9, fR: 1.9, lLz: .05, lRz: -.05 }), rx: -.35 * sin(q * PI), ry: 4 * PI * S(0, .97, q) }),
  rad: q => ({ p: pose({ lLz: -.85, lRz: .85, aLz: -2.4, aRz: 2.4 }), rz: 2 * PI * S(.02, .96, q) }),
  spagaat: q => { const k = sin(PI * min(1, q * 1.02)) ** .5; return { p: pose({ lLz: -1.42 * k, lRz: 1.42 * k, aLz: -1.75 * k, aRz: 1.75 * k, hx: .2 * k }), ry: 0 }; },
  trap: q => { const k = sin(PI * min(1, q * 1.02)) ** .6; return { p: pose({ tx: .35 * k, tz: .3 * k, lRx: 1.75 * k, sR: -.05, lLx: .9 * k, sL: -2.1 * k, aLx: 1.2, aRx: -.4, fL: 1.7, fR: 1.5, aRz: .5 }), ry: 2 * PI * S(.1, .9, q) }; },
};
// ---- getting under a barrier: roll, or slide on the knees
export const kneel = pose({ y: -.36, rx: .62, tx: .55, hx: -.5, lLx: .55, lRx: .55, sL: -2.05, sR: -2.05, lLz: -.18, lRz: .18, aLx: -.4, aRx: -.4, aLz: -1.35, aRz: 1.35 });
export const ball = pose({ tx: -.9, lLx: 1.95, lRx: 1.95, sL: -2.3, sR: -2.3, aLx: 1.1, aRx: 1.1, fL: 1.4, fR: 1.4, hx: -.5 });
// ---- dances. One beat is about .58 s, the same as the tune.
const B = .58, tri = x => abs((x % 2 + 2) % 2 - 1) * 2 - 1;
export const DANCES = {
  juich: t => { const b = t / B * PI, h = abs(sin(b)); return { p: pose({ y: h * .26, lLx: .5 * h, lRx: .1 * h, sL: -1.0 * h, sR: -.6 * h, aLz: -2.6 + sin(b * 2) * .25, aRz: 2.6 + sin(b * 2) * .25, hx: .15, hz: sin(b) * .15 }) }; },
  robot: t => { const n = floor(t / B * 2) % 8, a = [0, 1, 1, 0, 2, 2, 3, 3][n], q = min(1, (t / B * 2 % 1) * 6), j = q < 1 ? .04 : 0; return { p: pose({ y: -.03 * (n % 2) - j, ty: [0, .45, .45, 0, -.45, -.45, 0, 0][n], hy: [0, .6, -.6, 0, -.6, .6, .5, -.5][n], hz: [0, 0, 0, .25, 0, 0, -.25, 0][n], aLz: a === 1 || a === 3 ? -1.5 : -.35, aRz: a === 2 || a === 3 ? 1.5 : .35, aLx: a === 0 ? 1.5 : 0, aRx: a === 0 ? 0 : a === 1 ? 1.5 : 0, fL: a === 0 ? 0 : 1.57, fR: 1.57, sL: -.15 * (n % 2), lLx: .15 * (n % 2), lLz: -.1, lRz: .1 }), hard: 1 }; },
  disco: t => { const b = t / B, s = sin(b * PI), left = floor(b / 4) % 2, up = .5 + .5 * s, hi = { x: .25 + up * .1, z: .35 + up * 1.95 }; return { p: pose({ y: -.05 + abs(s) * .05, rz: s * .07, tz: -s * .16, ty: s * .25, hy: (left ? 1 : -1) * .35 * up, hx: .15 * up, lLz: -.22, lRz: .22, lLx: .3 * max(0, s), lRx: .3 * max(0, -s), sL: -.6 * max(0, s), sR: -.6 * max(0, -s), ...(left ? { aLx: hi.x, aLz: -hi.z, aRz: .75, fR: 1.9, aRx: -.4 } : { aRx: hi.x, aRz: hi.z, aLz: -.75, fL: 1.9, aLx: -.4 }) }) }; },
  kikker: t => { const b = (t / B / 2) % 1, up = b > .4 && b < .85 ? sin((b - .4) / .45 * PI) : 0, d = 1 - S(.0, .12, abs(b - .28) - .1) * (up > 0 ? 1 : .4); const c = up > 0 ? 0 : d; return { p: pose({ y: up * .75 - .27 * c, lLx: 1.5 * c + .1, lRx: 1.5 * c + .1, lLz: -.55 * c - .8 * up, lRz: .55 * c + .8 * up, sL: -2.0 * c - .4 * up, sR: -2.0 * c - .4 * up, tx: -.3 * c + .1 * up, aLx: .8 * c, aRx: .8 * c, aLz: -.2 - 2.1 * up, aRz: .2 + 2.1 * up, hx: .25 }) }; },
  glijpas: t => { const b = t / B, s = tri(b), l = floor(b) % 2; return { p: pose({ y: -.03, tx: -.12, hx: .1, hy: .3 * sin(b * .8), lLx: s * .5, lRx: -s * .5, sL: l ? -.1 : -.75, sR: l ? -.75 : -.1, aLx: -s * .45, aRx: s * .45, aLz: -.3, aRz: .3, fL: .6, fR: .6 }), x: tri(b / 8) * .55, ry: PI / 2 * (floor(b / 8 + .5) % 2 ? 1 : -1) * .85 }; },
  tol: t => { const c = (t / B / 8) % 1, on = S(.05, .15, c) * (1 - S(.72, .85, c)); return { p: pose({ y: .03 * on, lLx: 1.35 * on, lLz: -.55 * on, sL: -2.2 * on, aLx: .3 * on, aRx: .3 * on, aLz: on > .5 ? -2.7 : -1.2, aRz: on > .5 ? 2.7 : 1.2, fL: .3, fR: .3, hx: .1 }), ry: 10 * PI * S(.1, .8, c) }; },
  breakdance: t => { const c = (t / B / 12) % 1, up = S(.12, .2, c) * (1 - S(.78, .88, c)); if (up < .02) return DANCES.disco(t); return { p: pose({ y: .16 * up, lLz: -1.15 * up, lRz: 1.15 * up, sL: -.5 - .5 * sin(t * 6), sR: -.5 + .5 * sin(t * 6), aLz: -2.0 * up, aRz: 2.0 * up, fL: 1.0 * up, fR: 1.0 * up }), rz: PI * up, ry: 14 * PI * S(.18, .8, c) }; },
};
