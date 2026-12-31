// Every sound is synthesised, so there are no audio files to load.
let ac, out, noise; const last = {};
const ok = (k, gap) => { if (!ac || ac.state !== 'running') return false; const t = ac.currentTime; if (t - (last[k] || 0) < gap) return false; last[k] = t; return true; };
const tone = (f0, f1, len, vol, type = 'sine', at = 0) => { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .02); };
const hiss = (freq, len, vol, type = 'bandpass', q = 1) => { const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + len); };
const SC = [0, 2, 4, 7, 9]; const note = i => 392 * 2 ** ((Math.floor(i / 5) * 12 + SC[i % 5]) / 12);
export const sound = {
  start(m) { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); out = ac.createGain(); out.connect(c).connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } ac.resume(); this.mute(m); } catch {} },
  mute(m) { if (out) out.gain.value = m ? 0 : .5; },
  shot(w) {
    if (w === 'lance') { if (ok('lance', .09)) { tone(150, 60, .14, .2, 'triangle'); hiss(1100, .12, .14); } } else if (w === 'scatter') { if (ok('scatter', .08)) hiss(1300, .1, .16, 'bandpass', .8); }
    else if (w === 'axe') { if (ok('axe', .09)) hiss(700 + Math.random() * 300, .16, .14, 'bandpass', 3); } else if (w === 'flask') { if (ok('flask', .1)) tone(300, 520, .12, .08); } else if (w === 'storm') { if (ok('storm', .07)) tone(900 + Math.random() * 500, 300, .05, .05, 'sawtooth'); }
    else if (ok('shot', .055)) hiss(2600 + Math.random() * 900, .06, .10, 'bandpass', 1.5);
  },
  zap() { if (ok('zap', .07)) { hiss(4200, .07, .14, 'highpass'); tone(1500, 220, .07, .07, 'sawtooth'); } },
  twang() { if (ok('twang', .15)) { tone(520, 180, .18, .12, 'triangle'); } },
  thunder() { if (ok('thunder', .12)) { hiss(3000, .12, .4, 'highpass'); hiss(240, .6, .7, 'lowpass'); tone(80, 30, .5, .5); } },
  squish() { if (ok('squish', .08)) { tone(420, 110, .16, .2); tone(180, 340, .1, .12, 'sine', .08); } },
  dash() { if (ok('dash', .1)) { hiss(1500, .22, .3, 'bandpass', .7); tone(300, 760, .16, .12); } },
  rally() { if (ok('rally', .12)) { tone(660, 660, .09, .13, 'triangle'); tone(880, 880, .13, .13, 'triangle', .06); } },
  drum() { if (ok('drum', .31)) tone(105, 48, .2, .4); },
  hit() { if (ok('hit', .05)) tone(320, 160, .05, .07, 'square'); },
  kill(b) { if (ok('kill', .045)) { tone(b ? 170 : 260 + Math.random() * 90, 70, b ? .22 : .09, .16, 'triangle'); hiss(900, .07, .10); } },
  lost() { if (ok('lost', .07)) tone(420, 150, .16, .16, 'sawtooth'); },
  gate(i, v) { if (!ok('gate', .02)) return; const n = Math.min(i, 14); tone(note(n), note(n), .2, .22, 'triangle'); tone(note(n) * 2, note(n) * 2, .14, .08); if (v > 1) [2, 4, 5].forEach((k, j) => tone(note(n + k), note(n + k), .22, .18, 'triangle', .07 * (j + 1))); },
  up(v) { if (ok('up', .04)) tone(420 + Math.min(40, Math.max(-10, v)) * 16, 470 + Math.min(40, Math.max(-10, v)) * 16, .07, .11, 'triangle'); },
  turn() { if (ok('turn', .1)) { tone(520, 780, .16, .24, 'triangle'); tone(780, 1040, .2, .2, 'triangle', .09); } },
  bad() { if (ok('bad', .1)) { tone(240, 90, .4, .35, 'sawtooth'); hiss(400, .3, .3, 'lowpass'); } },
  clank() { if (ok('clank', .06)) { tone(880 + Math.random() * 200, 620, .05, .05, 'square'); hiss(1800, .05, .08); } },
  boom(r) { if (ok('boom', r > 1 ? .08 : .12)) { tone(r > 1 ? 130 : 180, 36, r > 1 ? .4 : .15, r > 1 ? .5 : .18, 'sine'); hiss(r > 1 ? 420 : 800, r > 1 ? .4 : .14, r > 1 ? .5 : .16, 'lowpass'); } },
  buy() { if (ok('buy', .05)) { tone(660, 660, .1, .2, 'triangle'); tone(990, 990, .18, .2, 'triangle', .07); } },
  no() { if (ok('no', .1)) tone(200, 170, .12, .16, 'square'); },
  prize() { if (ok('prize', .1)) [0, 2, 4, 5, 7].forEach((k, j) => tone(note(k + 3), note(k + 3), .25, .2, 'triangle', .1 + j * .07)); },
  spree(t) { if (ok('spree', .1)) [0, 2, 4, 7].forEach((k, j) => { tone(note(k + t), note(k + t), .22, .24, 'square', j * .055); tone(note(k + t) * 2, note(k + t) * 2, .16, .1, 'triangle', j * .055); }); },
  crash() { if (ok('crash', .1)) { hiss(500, .45, .6, 'lowpass'); tone(120, 40, .35, .4, 'triangle'); } },
  roar() { if (ok('roar', 1)) { tone(110, 45, 1.1, .4, 'sawtooth'); tone(83, 38, 1.2, .35, 'square'); hiss(300, .9, .35, 'lowpass'); } },
  warn() { if (ok('warn', .3)) [0, .22, .44].forEach(t => tone(660, 620, .12, .14, 'square', t)); },
  slam() { if (ok('slam', .1)) { tone(95, 28, .6, .7, 'sine'); hiss(260, .5, .8, 'lowpass'); } },
  win() { if (ok('win', 1)) { this.slam(); [0, 2, 4, 5, 7, 9, 10].forEach((k, j) => tone(note(k), note(k), .45, .22, 'triangle', .5 + j * .11)); } },
  lose() { if (ok('lose', 1)) [392, 330, 294, 196].forEach((f, j) => tone(f, f * .97, .4, .22, 'triangle', j * .2)); },
};
