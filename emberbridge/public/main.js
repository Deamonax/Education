import * as THREE from 'three';
import CFG from './config.js';
import { Sim, radius, price } from './sim.js';
import { geometry, toon, Crowd, Quads, Sparks, water } from './gfx.js';
import { sound } from './sound.js';
const $ = id => document.getElementById(id), stage = $('stage'), FOG = '#a9dcff';
const rend = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
rend.toneMapping = THREE.NeutralToneMapping; rend.toneMappingExposure = 1.08; rend.shadowMap.enabled = true; rend.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(44, .5, .5, 170); scene.background = new THREE.Color(FOG); scene.fog = new THREE.Fog(FOG, 48, 125);
{ // soft sky lighting baked from a tiny gradient scene
  const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){vec3 c=mix(vec3(.78,.66,.5),vec3(.62,.82,1.25),smoothstep(-.25,.45,p.y));c+=vec3(3.2,2.7,2.)*pow(max(dot(p,normalize(vec3(-.5,.8,.4))),0.),24.);gl_FragColor=vec4(c,1.);}' })));
  const g = new THREE.PMREMGenerator(rend); scene.environment = g.fromScene(s, .03).texture; scene.environmentIntensity = .62;
}
const sun = new THREE.DirectionalLight('#fff0d2', 2.7); sun.position.set(-9, 15, 5); sun.target.position.set(1, 0, -11); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -19, near: 1, far: 60 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.intensity = .72; scene.add(sun, sun.target);
const sea = water(FOG); scene.add(sea);
// bridge: one 12 m piece, repeated and wrapped as the squad runs
const inst = (g, n, mat, cast) => { const m = new THREE.InstancedMesh(g, mat, n); m.frustumCulled = false; m.castShadow = !!cast; m.receiveShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), E3 = new THREE.Euler();
const put = (m, i, x, y, z, ry = 0, s = 1, rx = 0, rz = 0, sx = 1) => m.setMatrixAt(i, M.compose(P3.set(x, y, z), Q.setFromEuler(E3.set(rx, ry, rz)), S3.set(s * sx, s, s)));
const bridge = inst(geometry('bridge'), 12, toon({ roughness: .85, rim: .05 }), true), gates = inst(geometry('gate'), 48, toon({ roughness: .5 }), true), crates = inst(geometry('crate'), 8, toon({ roughness: .5 }), true), boats = inst(geometry('boat'), 5, toon()), rocks = inst(geometry('rock'), 7, toon({ roughness: .9, rim: .1 })), boltM = inst(geometry('bolt'), 700, toon({ roughness: .4 }));
const label = (text, a, b, w = 512, h = 256) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); if (a) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.13)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(w * .42, 0); x.lineTo(w * .2, h); x.lineTo(0, h); x.fill(); x.strokeStyle = 'rgba(190,240,255,.85)'; x.lineWidth = 14; x.strokeRect(5, 5, w - 10, h - 10); } x.font = `${h * (a ? .94 : .7)}px "Titan One"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = h * .13; x.strokeStyle = '#141a33'; const y = h * .54; x.strokeText(text, w / 2, y + h * .025); x.strokeText(text, w / 2, y); x.fillStyle = a ? '#fff' : '#ffd93b'; x.fillText(text, w / 2, y); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
await document.fonts.load('60px "Titan One"').catch(() => {});
// gate panels: each has its own little canvas, redrawn only when its number changes
const SKIN = { plus: ['#35a0ff', '#0d55ea'], minus: ['#ff5a4a', '#c4121f'], open: ['#ffd34a', '#f08a10'], lock: ['#8d97ad', '#4d566e'], div: ['#a45cf0', '#5a1bb0'] };
const board = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c, x: c.getContext('2d'), t, key: '' }; };
const big = (x, text, cx, cy, size, fill = '#fff') => { x.font = `${size}px "Titan One"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * .19; x.strokeStyle = '#141a33'; x.strokeText(text, cx, cy + size * .03); x.fillStyle = fill; x.fillText(text, cx, cy); };
const panelG = new THREE.PlaneGeometry(1, 1.12), panels = Array.from({ length: 26 }, () => { const b = board(320, 128), m = new THREE.Mesh(panelG, new THREE.MeshBasicMaterial({ map: b.t, transparent: true, opacity: .93, toneMapped: false })); m.visible = false; scene.add(m); return { b, m }; });
function paintGate(b, g) {
  const open = g.kind === 'mul' && g.lock <= 0, sk = g.kind === 'div' ? 'div' : g.kind === 'mul' ? (open ? 'open' : 'lock') : g.v > 0 ? 'plus' : 'minus', txt = g.kind === 'div' ? '÷2' : g.kind === 'mul' ? '×2' : (g.v > 0 ? '+' : '') + g.v, full = g.cap && g.v >= g.cap, key = sk + txt + Math.ceil(g.lock || 0) + full; if (b.key === key) return; b.key = key;
  const x = b.x, W = 320, H = 128, G = x.createLinearGradient(0, 0, 0, H); G.addColorStop(0, SKIN[sk][0]); G.addColorStop(1, SKIN[sk][1]); x.fillStyle = G; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(130, 0); x.lineTo(70, H); x.lineTo(0, H); x.fill();
  x.strokeStyle = sk === 'minus' ? '#ffc0a8' : sk === 'div' ? '#e3c4ff' : 'rgba(210,245,255,.9)'; x.lineWidth = 8; x.strokeRect(4, 4, W - 8, H - 8);
  if (sk === 'lock') { big(x, '×2', 88, 68, 74, '#d5dbe8'); x.fillStyle = '#ffc93a'; x.strokeStyle = '#141a33'; x.lineWidth = 7; x.beginPath(); x.arc(184, 52, 15, Math.PI, 0); x.lineTo(199, 62); x.moveTo(169, 52); x.lineTo(169, 62); x.stroke(); x.beginPath(); x.roundRect(162, 58, 44, 36, 7); x.stroke(); x.fill(); big(x, Math.ceil(g.lock), 260, 70, 50, '#ffe27a'); } else { big(x, txt, 160, 70, 100); if (full) big(x, 'MAX', 276, 104, 28, '#ffe27a'); }
  b.t.needsUpdate = true;
}
// power icons, drawn as simple shapes
const PW = { rapid: ['Rapid fire', '#ffc21f'], pierce: ['Piercing bolts', '#ff7a1a'], blast: ['Blast bolts', '#ff4326'], shield: ['Shield', '#3aa0ff'], frost: ['Frost', '#5fe0ff'], cage: ['Reinforcements', '#46c95a'],
  bow: ['Crossbow', '#2f7df0', 'Steady and reliable'], scatter: ['Scatterbow', '#e09a1c', 'Wide but short. Get close to crowds'], lance: ['Siege lance', '#7a879e', 'Slow, but pierces whole lines and shields'], axe: ['Whirl axes', '#c0563a', 'They fly back and hit again'], flask: ['Fire flasks', '#ff6a1a', 'Thrown over the front row. The ground burns'], storm: ['Storm rod', '#7b4fe0', 'Lightning jumps between raiders'], better: ['Better weapon', '#f2b233', 'Improves the weapon you carry'] };
const TAG = { fire: ['Fire', '#ff5a1f'], frost: ['Frost', '#35b9e6'], storm: ['Storm', '#8a5cf6'], squad: ['Squad', '#35ad53'], guard: ['Guard', '#3b7df0'] };
const CARD = { sparks: ['Spark bolts', 'Every 4th shot explodes'], chain: ['Chain fire', 'Raiders killed by a blast explode too. Blasts hurt bosses more'], steam: ['Steam', 'Blasts slow whoever survives. Bosses attack less often'], chill: ['Frost tips', 'Every hit slows a raider to half speed'], shatter: ['Shatter', 'Slowed raiders burst. Bosses take 40% more damage'], static: ['Static', 'Every 9th kill calls down lightning'], conduct: ['Conductor', 'Lightning jumps twice as far and strikes bosses too'], bounce: ['Ricochet', 'Shots bounce to a second raider'],
  medic: ['Field medic', 'Kills earn new soldiers much faster'], recruit: ['Drill sergeant', 'Blue gates give half again as many soldiers'], revenge: ['Revenge', 'Every soldier you lose makes the rest shoot faster'], veteran: ['Veterans', 'Double damage, but blue gates give half'], wall: ['Shield wall', 'Every 14 kills add a shield'], thorns: ['Thorns', 'A blocked hit explodes and hurts the boss'], comet: ['Comet dash', 'A dash leaves a blast and recharges twice as fast'], ember: ['Hot ember', 'Your ember fills half again as fast'] };
for (const k in CARD) PW['c_' + k] = [CARD[k][0], TAG[CFG.perks[k].tag][1]];
const GLYPH = { sparks: 'M0-34L8-9L33-10L13 5L21 30L0 15L-21 30L-13 5L-33-10L-8-9Z', chain: 'M-14-30C-10-18-1-13-3 2C-5 13-14 17-19 17C-28 17-33 8-31-1C-29-9-22-12-14-30ZM15-14C18-4 27 1 25 14C23 25 15 29 9 29C1 29-4 21-2 13C0 5 8 1 15-14Z', steam: 'M-28 12A13 13 0 0 1-22-12A17 17 0 0 1 11-18A14 14 0 0 1 27 12ZM-18 20H-10V32H-18ZM-4 20H4V32H-4ZM10 20H18V32H10Z', chill: 'M0-36L13-6L5-6L5 34L-5 34L-5-6L-13-6Z', shatter: 'M-6-33L16-24L6-6L-18-8ZM10-2L31-14L28 14L12 16ZM-24 0L2-2L6 14L-14 32L-30 18ZM12 21L26 20L16 34Z',
  static: 'M8-36L-20 6H-3L-9 36L21-9H4Z', conduct: 'M-20-34L-33-6H-24L-28 14L-10-14H-19L-12-34ZM22-20L6 8H16L10 34L33 0H22L31-20ZM-8 6H4V12H-8Z', bounce: 'M-32 26L-6-6L10 12L22-8L14-14L36-28L36-2L29-6L11 25L-6 6L-24 32Z', medic: 'M-10-32H10V-10H32V10H10V32H-10V10H-32V-10H-10Z', recruit: 'M0-34L30-8V8L0-16L-30 8V-8ZM0-6L30 18V32L0 10L-30 32V18Z', revenge: 'M0-32C20-32 30-19 28-3C27 8 20 12 18 16V30H-18V16C-20 12-27 8-28-3C-30-19-20-32 0-32ZM-16-6A7 7 0 1 0-3-6A7 7 0 1 0-16-6ZM3-6A7 7 0 1 0 16-6A7 7 0 1 0 3-6Z', veteran: 'M0-35L9-12L34-12L14 4L21 28L0 14L-21 28L-14 4L-34-12L-9-12Z',
  wall: 'M-33-24H-3V8C-3 20-12 26-18 30C-24 26-33 20-33 8ZM3-24H33V8C33 20 24 26 18 30C12 26 3 20 3 8Z', thorns: 'M0-36L8-19L26-26L19-8L36 0L19 8L26 26L8 19L0 36L-8 19L-26 26L-19 8L-36 0L-19-8L-26-26L-8-19Z', comet: 'M34 0A14 14 0 1 1 8-8L-36-20L2 0L-34 6L4 9L-24 26L14 13A14 14 0 0 0 34 0Z', ember: 'M0-34C6-18 24-10 22 10C20 26 8 31 0 31C-10 31-22 24-22 8C-22-4-12-8-11-18C-4-14-2-20 0-34Z' };
const WEAPONS = ['bow', 'scatter', 'lance', 'axe', 'flask', 'storm'];
function icon(x, k, cx, cy, r) {
  x.save(); x.translate(cx, cy); x.scale(r / 50, r / 50); x.lineJoin = x.lineCap = 'round'; x.fillStyle = PW[k][1]; x.strokeStyle = '#141a33'; x.lineWidth = 9; x.beginPath(); x.arc(0, 0, 45, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.strokeStyle = '#141a33'; x.lineWidth = 6;
  const P = d => { const p = new Path2D(d); x.stroke(p); x.fill(p); };
  if (k[1] === '_' && GLYPH[k.slice(2)]) { x.lineWidth = 7; P(GLYPH[k.slice(2)]); }
  else if (k === 'rapid') { P('M-26-24L-8 0L-26 24H-10L8 0L-10-24Z'); P('M2-24L20 0L2 24H16L34 0L16-24Z'); }
  else if (k === 'bow') { P('M-30 6C-24-16-10-24 0-24C10-24 24-16 30 6L22 8C16-8 8-14 0-14C-8-14-16-8-22 8Z'); P('M-5-32H5V28H-5Z'); }
  else if (k === 'scatter') { for (const a of [-.62, 0, .62]) { x.save(); x.rotate(a); P('M0-36L9-20H4V20H-4V-20H-9Z'); x.restore(); } }
  else if (k === 'lance') { x.save(); x.rotate(.7); P('M0-42L13-14H5V36H-5V-14H-13Z'); x.restore(); }
  else if (k === 'axe') { x.save(); x.rotate(.5); P('M-4-30H4V34H-4Z'); P('M4-26C18-34 30-24 32-10C24-8 14-6 4-2Z'); P('M-4-26C-18-34-30-24-32-10C-24-8-14-6-4-2Z'); x.restore(); }
  else if (k === 'flask') { P('M-7-32H7V-14C20-8 24 4 22 14C19 27 8 31 0 31C-8 31-19 27-22 14C-24 4-20-8-7-14Z'); x.fillStyle = '#ff6a1a'; x.beginPath(); x.moveTo(0, -4); x.bezierCurveTo(14, 8, 10, 22, 0, 22); x.bezierCurveTo(-10, 22, -14, 8, 0, -4); x.fill(); }
  else if (k === 'storm') P('M8-36L-20 6H-3L-9 36L21-9H4Z'); else if (k === 'better') P('M0-34L26-4H11V12H-11V-4H-26ZM-11 18H11V30H-11Z'); else if (k === 'pierce') P('M0-34L18-12H7V8H16L0 32L-16 8H-7V-12H-18Z'); else if (k === 'blast') P('M0-34C6-18 24-10 22 10C20 26 8 31 0 31C-10 31-22 24-22 8C-22-4-12-8-11-18C-4-14-2-20 0-34Z'); else if (k === 'shield') P('M0-31L25-21V2C25 18 12 27 0 33C-12 27-25 18-25 2V-21Z');
  else if (k === 'frost') { for (const w of [13, 6]) { x.lineWidth = w; x.strokeStyle = w > 9 ? '#141a33' : '#fff'; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -29); x.moveTo(-9, -25); x.lineTo(0, -16); x.lineTo(9, -25); x.stroke(); x.rotate(Math.PI / 3); } } } else { P('M-26 28C-26 8-14 2 0 2C14 2 26 8 26 28Z'); x.beginPath(); x.arc(0, -13, 14, 0, 7); x.stroke(); x.fill(); }
  x.restore();
}
const tags = Array.from({ length: 8 }, () => { const b = board(256, 256), m = new THREE.Sprite(new THREE.SpriteMaterial({ map: b.t, toneMapped: false, depthTest: false })); m.visible = false; m.renderOrder = 7; scene.add(m); return { b, m }; });
function paintTag(b, w) { const key = w.prize + Math.ceil(w.hp); if (b.key === key) return; b.key = key; const x = b.x; x.clearRect(0, 0, 256, 256); const wk = w.prize === 'better' ? sim.weapon : w.prize; if (w.arms) { icon(x, w.prize, 128, 104, 62); big(x, PW[w.prize][0], 128, 24, w.prize === 'better' ? 31 : 36, '#ffe27a'); } else icon(x, w.prize, 128, 86, 78); x.fillStyle = '#141a33'; x.beginPath(); x.roundRect(28, 176, 200, 66, 22); x.fill(); x.fillStyle = '#5a1624'; x.beginPath(); x.roundRect(36, 184, 184, 50, 15); x.fill(); x.fillStyle = '#ff9a2e'; x.beginPath(); x.roundRect(36, 184, Math.max(20, 184 * w.hp / w.max), 50, 15); x.fill(); big(x, Math.ceil(w.hp), 128, 211, 46); b.t.needsUpdate = true; }
const squads = Object.fromEntries(WEAPONS.map(w => [w, w === 'bow' ? new Crowd('soldier', CFG.maxUnits + 40, { rim: .35, roughness: .42 }, true) : null])), squad = w => { if (!squads[w]) scene.add((squads[w] = new Crowd('soldier_' + w, CFG.maxUnits + 40, { rim: .35, roughness: .42 }, true)).mesh); return squads[w]; }; let men = squads.bow; const near = new Crowd('raider', 760, { rim: .16, roughness: .42 }), far = new Crowd('raiderLow', 1500, { rim: .1, roughness: .5 }), kinds = { shield: new Crowd('shield', 160, { rim: .2 }), bomber: new Crowd('bomber', 60, { rim: .2 }), runner: new Crowd('runner', 200, { rim: .3 }), bat: new Crowd('bat', 200, { rim: .35 }), blob: new Crowd('blob', 90, { rim: .5, roughness: .22 }), archer: new Crowd('archer', 70, { rim: .2 }), drummer: new Crowd('drummer', 30, { rim: .2 }), ram: new Crowd('ram', 6, { rim: .15 }, true) }, foeCrowds = [near, far, ...Object.values(kinds)]; kinds.mini = kinds.blob;
const racks = inst(geometry('rack'), 6, toon({ roughness: .42 }), true), axeM = inst(geometry('axe'), 260, toon({ roughness: .35 })), flaskM = inst(geometry('flask'), 160, toon({ roughness: .3 })), spearM = inst(geometry('spear'), 200, toon({ roughness: .4 })); let arcs = [], shafts = [];
const blobs = new Quads(2300, 'float r=length(v);gl_FragColor=vec4(.10,.07,.16,(1.-smoothstep(.1,1.,r))*o);'), trails = new Quads(700, 'float a=(1.-abs(v.x));a*=a*smoothstep(1.,-1.,v.y);gl_FragColor=vec4((o<0.?vec3(1.,.42,.08):vec3(.25,.62,1.))*a*abs(o),1.);', true);
const glow = new Quads(60, 'float r=length(v);gl_FragColor=vec4(vec3(1.,.72,.22)*pow(max(0.,1.-r),2.)*o,1.);', true), sparks = new Sparks();
const bolts2 = new Quads(420, 'float a=1.-abs(v.x);gl_FragColor=vec4(mix(vec3(.36,.10,1.),vec3(1.),smoothstep(.45,.8,a)),smoothstep(0.,.45,a)*min(1.,o*1.6));'); bolts2.mesh.renderOrder = 6; scene.add(bolts2.mesh);
blobs.mesh.renderOrder = 1; glow.mesh.renderOrder = 2; trails.mesh.renderOrder = 4; sparks.mesh.renderOrder = 5; scene.add(men.mesh, ...foeCrowds.map(c => c.mesh), blobs.mesh, trails.mesh, glow.mesh, sparks.mesh);
// slam warning
const warn = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float k;void main(){float e=smoothstep(.86,.9,abs(v.x)),y=.5-v.y*.5,s=step(.5,fract(y*9.+abs(v.x)*.45-k*3.));float a=(.26+step(y,k)*.26+s*.12+e*.5)*smoothstep(0.,.08,y);gl_FragColor=vec4(1.,.10+.3*e,.05,a);}' })); warn.renderOrder = 3; const warns = [warn, warn.clone(), warn.clone()]; warns.forEach((w, i) => { if (i) w.material = warn.material.clone(); w.visible = false; scene.add(w); });
const safeM = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float k;void main(){float x=abs(v.x),e=smoothstep(.86,.93,x),s=step(.62,fract(v.y*5.+x*.7+k*2.2))*step(x,.55);gl_FragColor=vec4(mix(vec3(.05,.55,1.),vec3(.75,1.,1.),e+s*.6),.20+e*.65+s*.35);}' })); safeM.renderOrder = 3; safeM.visible = false; scene.add(safeM);
const circles = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { k: { value: 0 }, c: { value: new THREE.Color() } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float k;uniform vec3 c;void main(){float r=length(v);if(r>1.)discard;float e=smoothstep(.84,.9,r);gl_FragColor=vec4(c+e*.25,.2+step(r,k)*.32+e*.7);}' })); m.renderOrder = 3; m.visible = false; scene.add(m); return m; });
const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14, 0, 6.3, 0, 1.57), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying float f;void main(){vec4 m=modelViewMatrix*vec4(position,1.);f=1.-abs(dot(normalize(normalMatrix*normal),normalize(-m.xyz)));gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float f;uniform float k;void main(){gl_FragColor=vec4(vec3(.15,.5,1.)*(.03+f*f*f*.8)*(1.+k*2.),1.);}' })); dome.renderOrder = 6; dome.visible = false; scene.add(dome);
// boss puppet: each part turns on its own joint
const giant = name => {
  const mat = toon({ rim: .35, roughness: .4 }), g = new THREE.Group(), top = new THREE.Group(), part = (id, x, y, z) => { const q = geometry(name, [id]); q.translate(-x, -y, -z); const m = new THREE.Mesh(q, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
  const o = { mat, g, top, head: part(4, 0, 1.95, 0), aL: part(6, -.8, 1.75, 0), aR: part(7, .8, 1.75, 0), lL: part(1, -.33, .75, 0), lR: part(2, .33, .75, 0) }; top.add(part(0, 0, .7, 0), o.head, o.aL, o.aR); g.add(top, o.lL, o.lR); g.scale.setScalar(1.75); g.rotation.y = Math.PI; g.visible = false; scene.add(g); return o;
};
const GIANTS = { fire: giant('boss'), storm: giant('golem') }; const NAMES = { fire: 'Furnace King', storm: 'Storm Golem' };
// floating numbers
const pops = [], popT = {}; for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, toneMapped: false })); s.visible = false; s.renderOrder = 9; scene.add(s); pops.push({ s, t: 9 }); }
let pi = 0; const pop = (text, x, y, z, size = 1, life = .75) => { const o = pops[pi = (pi + 1) % pops.length]; o.s.material.map = popT[text] ||= label(text, null, null, 128 + text.length * 122, 256); o.w = (128 + text.length * 122) / 256; Object.assign(o, { x, y, z, t: 0, size, life }); o.s.material.needsUpdate = true; };

let sim, mode = 'title', corpses = [], shake = 0, slow = 0, clock = 0, camX = 0, gateRun = 0, gateT = 0, bossFall = 0, quality = 0, muted = false, dashFx = 0, dashDir = 1, moves = [], domeHit = 0, tip = '', tipT = 0;
// progress is kept in this browser
const save = { level: 1, coins: 0, up: {}, stars: {}, seen: {} };
try { const d = JSON.parse(localStorage.getItem('emberbridge-save') || '{}'); if (d.level >= 1) Object.assign(save, d); muted = localStorage.getItem('emberbridge-mute') === '1'; } catch {}
const keep = () => { try { localStorage.setItem('emberbridge-save', JSON.stringify(save)); } catch {} };
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
let lastLay = -1;
function reset() { const lays = [].concat(CFG.seeds[(save.level - 1) % CFG.seeds.length]); let seed; do seed = lays[Math.random() * lays.length | 0]; while (seed === lastLay && lays.length > 1); lastLay = seed; sim = new Sim({ level: save.level, up: save.up, seed, luck: Math.random() * 1e6 | 0 }); why = ''; $('pick').hidden = true; $('deck').innerHTML = ''; men = squads.bow; corpses = []; shake = slow = bossFall = domeHit = 0; GIANTS.fire.g.visible = GIANTS.storm.g.visible = dome.visible = false; arcs = []; shafts = []; for (const w of warns) w.visible = false; $('boss').hidden = true; pops.forEach(p => { p.t = 9; p.s.visible = false; }); $('n').textContent = sim.units.length; $('lv').textContent = save.level; $('chips').innerHTML = ''; say('Drag to steer', 3); }
function play() { reset(); mode = 'play'; $('camp').hidden = true; $('hud').hidden = false; drag = null; sound.start(muted); }
const say = (t, s = 3.2) => { tip = t; tipT = s; $('hint').textContent = t; $('hint').hidden = false; };
const teach = (k, t) => { if (save.seen[k] || tipT > 1.2) return; save.seen[k] = 1; keep(); say(t, 4); };
const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.2 6.7.8-5 4.6 1.4 6.7L12 17.4l-6 3.4 1.4-6.7-5-4.6 6.7-.8z"/></svg>';
function shop() {
  $('purse').textContent = save.coins; $('go').textContent = mode === 'end' && sim.state === 'lose' ? 'Try again' : `Play level ${save.level}`;
  $('shop').innerHTML = Object.entries(CFG.upgrades).map(([k, u]) => { const lv = save.up[k] || 0, max = lv >= u.max, c = price(k, lv); return `<button class="card" data-k="${k}" ${max || save.coins < c ? 'aria-disabled="true"' : ''}><b>${u.name} <i>${lv}</i></b><span>${u.note}</span><em>${max ? 'Max' : c}</em></button>`; }).join('');
}
$('shop').onclick = e => { const b = e.target.closest('.card'); if (!b) return; const k = b.dataset.k, lv = save.up[k] || 0, c = price(k, lv); sound.start(muted); if (lv >= CFG.upgrades[k].max || save.coins < c) { sound.no(); return; } save.coins -= c; save.up[k] = lv + 1; keep(); sound.buy(); shop(); $('shop').querySelector(`[data-k=${k}]`).focus({ preventScroll: true }); };
function finish(win) {
  mode = 'end'; const st = sim.stars(), c = sim.coins(), L = save.level; save.coins += c; if (win) { save.stars[L] = Math.max(st, save.stars[L] || 0); save.level = L + 1; } keep();
  $('campT').textContent = win ? `Level ${L} cleared!` : 'Bridge lost'; $('stars').hidden = !win; $('stars').innerHTML = [1, 2, 3].map(i => `<i class="${i <= st ? 'on' : ''}">${STAR}</i>`).join(''); $('stars').setAttribute('aria-label', `${st} of 3 stars`);
  $('campP').textContent = win ? `${sim.units.length} soldiers survived. You earned ${c} coins.${news(L + 1)}` : `${sim.boss?.on ? 'Follow the blue lane, or flick sideways to dash through a strike.' : why} You earned ${c} coins.`;
  { const B = sim.boss, on = B && B.on, f = win ? 1 : on ? 1 - B.hp / B.max : sim.progress(); $('near').hidden = win; $('nearT').textContent = on ? `${NAMES[B.kind]} had ${Math.max(1, Math.ceil(B.hp / B.max * 100))}% left` : `${Math.max(1, Math.round((1 - f) * 100))}% of the bridge to go`; $('nearF').style.transform = `scaleX(${f})`; } $('pick').hidden = true; $('hud').hidden = true; $('camp').hidden = false; $('camp').className = 'over end'; shop(); $('go').focus({ preventScroll: true });
}
let why = '', fxT = 0;
const FOES = { bat: 'bats', blob: 'splitting jellies', archer: 'archers', drummer: 'war drummers', ram: 'rolling logs' };
const news = L => { const cards = Object.keys(CARD).filter(k => L > 1 && CFG.perks[k].from === L).map(k => 'the card ' + CARD[k][0]), a = [...Object.keys(CFG.weaponFrom).filter(k => L > 1 && CFG.weaponFrom[k] === L).map(k => PW[k][0].toLowerCase()), ...Object.keys(FOES).filter(k => CFG.enemyFrom[k] === L).map(k => FOES[k]), ...cards.slice(0, 1)]; return a.length ? ` Next: ${a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a.at(-1) : a[0]}.` : ''; };

const rnd = (a, b) => a + Math.random() * (b - a);
function handle(e) {
  switch (e.k) {
    case 'shot': sound.shot(e.w); break;
    case 'pick': showPick(e.cards); break;
    case 'card': { const c = new THREE.Color(PW['c_' + e.card][1]); for (const u of sim.units) sparks.add(u.x, .7, u.z, 0, 1.4, 0, 1, .45, c.r, c.g, c.b, 0); banner('c_' + e.card, 0, 0, e.combo ? 'Combo!' : ''); e.combo ? (sound.prize(), sound.turn()) : sound.turn(); const d = document.createElement('canvas'); d.width = d.height = 76; icon(d.getContext('2d'), 'c_' + e.card, 38, 38, 36); d.title = CARD[e.card][0]; $('deck').append(d); break; }
    case 'full': sound.turn(); teach(sim.boss?.on ? 'emberB' : 'ember', sim.boss?.on ? 'Ember full! Fire hits hardest while he is stunned' : 'Ember full! Spend it on fire or on soldiers'); break;
    case 'inferno': shake = .7; sound.roar(); sound.boom(2); pop('INFERNO', 0, 2.6, -3, 1.5, 1.2); for (const u of sim.units) { sparks.add(u.x, .6, u.z, 0, 1.5, 0, 1.6, .5, 1, .5, .1, 0); sparks.burst(1, u.x, .5, u.z, 4, .5, .6, 1, .6, .15, 0, -2); } break;
    case 'call': shake = .25; sound.gate(3, 20); sound.prize(); pop('REINFORCEMENTS', 0, 2.2, -1.5, .9, 1.2); sparks.burst(34, sim.x, .5, 0, 4, .34, .7, .35, .9, .45, 0, 2); break;
    case 'nova': if (clock - fxT > .03) { fxT = clock; sparks.burst(7, e.x, .5, e.z, 3.4, .22, .45, .6, .92, 1, 2, 9); sparks.add(e.x, .5, e.z, 0, 0, 0, 2.2, .16, .45, .85, 1, 0); if (Math.random() < .3) sound.clank(); } break;
    case 'guard': domeHit = .6; break;
    case 'chip': if (Math.random() < (e.obj ? .3 : .6)) { const y = (e.y || .6) + rnd(-.4, .4); sparks.add(e.x, y, e.z + .2, 0, 0, 0, .7, .12, .6, .85, 1, 0); sparks.burst(2, e.x, y, e.z + .2, 3, .1, .35, e.boss ? 1 : .9, .7, .35, 2, 9); } e.obj || e.shield ? sound.clank() : sound.hit(); break;
    case 'kill': sparks.add(e.x, .55, e.z, 0, 0, 0, e.big ? 2.2 : 1.1, .16, .55, .8, 1, 0); sparks.burst(e.big ? 8 : 2, e.x, .5, e.z, 1.6, e.big ? .7 : .42, .45, .95, .86, .8, 1, -1, 1.2, .55); if (Math.random() < .5 || e.big) sparks.burst(e.big ? 8 : 2, e.x, .7, e.z, 4, .13, .6, 1, .25, .15, 2, 12);
      if (corpses.length < 220) corpses.push({ x: e.x, y: 0, z: e.z, vx: rnd(-1.6, 1.6), vy: rnd(2.6, 5), vz: -rnd(2, 5) * (e.power ? 1 : -.2), r: 0, w: -rnd(5, 10), t: 0, s: e.type === 'mini' ? .5 : e.big ? 1.75 : 1, y0: e.type === 'bat' ? .9 : 0, ph: e.ph, type: e.type });
      if (e.type === 'ram') { sparks.burst(30, e.x, .6, e.z, 6, .3, .9, .6, .36, .18, 2, 13); shake = Math.max(shake, .45); sound.crash(); pop('SMASHED', e.x * .7, 2, e.z + .5, 1.3, 1); } else if (e.type === 'blob') { sparks.burst(14, e.x, .5, e.z, 4, .3, .6, .95, .25, .6, 2, 10); sound.squish(); } else if (e.type === 'bat') sparks.burst(5, e.x, 1.2, e.z, 2, .3, .5, .6, .25, .9, 0, 1); sound.kill(e.big); break;
    case 'lost': if (!why || why[0] === 'R') why = 'Raiders got through. Shoot the front row before it reaches you.'; corpses.push({ x: e.x, y: 0, z: e.z, vx: rnd(-1, 1), vy: rnd(2.5, 4), vz: rnd(1, 4), w: rnd(5, 9), r: 0, t: 0, s: 1, ph: 0, blue: 1 }); sparks.burst(3, e.x, .5, e.z, 2, .4, .4, .5, .7, 1, 1, 0, 1, .7); sound.lost(); break;
    case 'gate': if (e.v > 0) { gateRun = clock - gateT < 1.4 ? gateRun + 1 : 0; gateT = clock; sound.gate(gateRun, e.v); pop('+' + e.v, e.x * .8, 1.6, -.3, 1.15 + Math.min(1, e.v / 30)); sparks.add(e.x, .8, -.2, 0, 0, 0, 4.2, .28, .2, .6, 1, 0); sparks.burst(Math.min(30, 10 + e.v), e.x, .4, 0, 3.4, .24, .55, 1, .8, .25, 0, 3); } else if (e.v < 0) { why = 'That gate cost you. Shoot red gates until they turn blue.'; pop('' + e.v, e.x * .8, 1.6, -.3, 1.6, 1); shake = Math.max(shake, .45); sound.bad(); } break;
    case 'up': sound.up(e.v); break;
    case 'turn': sparks.burst(20, e.x, .8, e.z + .3, 4, .4, .5, .3, .7, 1, 0, 1); sparks.add(e.x, .8, e.z + .3, 0, 0, 0, 4, .25, .3, .7, 1, 0); sound.turn(); break;
    case 'open': sparks.burst(26, e.x, .8, e.z + .3, 5, .24, .8, 1, .8, .25, 2, 12); sparks.add(e.x, .8, e.z + .3, 0, 0, 0, 5, .3, 1, .8, .3, 0); pop('OPEN', e.x * .7, 2, e.z + .5, 1.3, 1); sound.prize(); break;
    case 'prize': { const c = new THREE.Color(PW[e.prize][1]); sparks.burst(30, e.x, .8, e.z, 6, .26, .9, .72, .42, .2, 2, 14); sparks.burst(8, e.x, .6, e.z, 2, 1.5, .7, .95, .88, .75, 1, 0, 1, .6); sparks.add(e.x, 1, e.z, 0, 0, 0, 5, .3, c.r, c.g, c.b, 0);
      for (let i = 0; i < 26; i++) { const t = .35 + i * .014; sparks.add(e.x + rnd(-.4, .4), 1 + rnd(-.4, .5), e.z + rnd(-.3, .3), (sim.x - e.x) / t, 1.2 / t * rnd(0, 1), -e.z / t, .55, t, c.r, c.g, c.b, 0, 1.5); }
      if (e.arms) { men = squad(sim.weapon); teach('w_' + e.prize, PW[e.prize][2]); for (const u of sim.units) sparks.add(u.x, .7, u.z, 0, 1, 0, .9, .35, c.r, c.g, c.b, 0); } banner(e.prize, e.arms ? 0 : e.n, e.arms && e.tier); shake = Math.max(shake, .3); sound.crash(); sound.prize(); domeHit = 1; break; }
    case 'zap': arcs.push({ p: e.pts, t: .13, s: Math.random() * 9 }); { const q = e.pts.at(-1); sparks.add(q[0], .7, q[1], 0, 0, 0, 1.1, .12, .5, .4, 1, 0); } sound.zap(); break;
    case 'loose': shafts.push({ x0: e.x, z0: e.z, x1: e.to, t: 0, T: e.T }); sound.twang(); break;
    case 'land': if (e.big) { for (let i = 0; i < 3; i++) arcs.push({ p: [[e.x + rnd(-.3, .3), 0], [e.x, 0]], sky: 1, t: .2, s: i * 7 }); sparks.add(e.x, .4, 0, 0, 0, 0, 5, .22, .35, .8, 1, 0); sparks.burst(16, e.x, .2, 0, 5, .3, .6, .4, .85, 1, 0, 2); shake = Math.max(shake, .5); sound.thunder(); } else { sparks.burst(8, e.x, .2, 0, 3, .5, .5, 1, .55, .2, 0, 1); sparks.burst(5, e.x, .1, 0, 2, .7, .5, .9, .84, .7, 1, 0, 1, .6); sound.boom(.8); } if (e.n) why = e.big ? 'Lightning lands inside the blue circles. Keep moving.' : 'Archers aim where you stand. Step out of the circle.'; break;
    case 'boom': if (e.r < 1.5 && clock - fxT < .022) break; fxT = clock; sparks.add(e.x, .5, e.z, 0, 0, 0, e.r * 3.2, .22, 1, .55, .15, 0); sparks.burst(e.r > 1 ? 14 : 3, e.x, .5, e.z, 3 * e.r, .5 * e.r, .45, 1, .5, .15, 0, 0, 1); if (e.r > 1) { sparks.burst(8, e.x, .5, e.z, 2.5, 1.2, .7, .35, .3, .32, 1, -1, 1.2, .6); shake = Math.max(shake, .35); } sound.boom(e.r); break;
    case 'block': domeHit = 1; sparks.burst(3, e.x, .8, e.z, 3, .3, .3, .3, .7, 1, 0); sound.clank(); break;
    case 'crash': why = 'Something heavy hit you. Break it open or steer around it.'; sparks.burst(30, e.x, .8, e.z, 5, .26, .8, .72, .42, .2, 2, 14); shake = .6; sound.crash(); break;
    case 'rage': pop('ENRAGED', 0, 4.4, sim.boss.z + 2, 1.35, 1.4); shake = .5; sound.roar(); break;
    case 'boss': $('bossN').textContent = NAMES[sim.boss.kind]; tipT = .01; $('boss').hidden = false; shake = .45; sound.roar(); break;
    case 'dash': sound.dash(); dashFx = .45; dashDir = e.dir; save.seen.dash = (save.seen.dash || 0) + 1; for (const u of sim.units) if (Math.random() < .5) sparks.add(u.x, .2, u.z, -e.dir * rnd(1, 3), .4, 0, .8, .4, .95, .9, .8, 1, 0, 1, .5); break;
    case 'perfect': pop('CLEAN DODGE', sim.x * .4, 1.9, -2.5, .62, 1.3); pop('×2 DAMAGE', e.x, 4.6, e.z + 2, 1.05, 1.6); sparks.burst(24, e.x, 3, e.z + 1.5, 4, .5, .7, .4, .85, 1, 0, 2); sound.prize(); teach('stun', 'Clean dodge! He is stunned and takes double damage'); break;
    case 'rally': pop('+1', sim.x + rnd(-.6, .6), 1.7, -.6, .8, .7); sound.rally(); $('n').classList.remove('up'); void $('n').offsetWidth; $('n').classList.add('up'); teach('rally', 'Fill the green bar with kills to earn a soldier'); break;
    case 'warn': sound.warn(); break;
    case 'slam': shake = .8; sparks.burst(26, e.x, .1, 0, 5.5, 1.1, .7, .93, .85, .72, 1, 0, 1.2, .75); sparks.burst(22, e.x, .2, 0, 7, .2, .8, .8, .7, .55, 2, 16); sparks.add(e.x, .3, 0, 0, 0, 0, 5.5, .22, 1, .5, .15, 0); sound.slam(); break;
    case 'win': slow = 1.5; shake = 1; sound.win(); $('boss').hidden = true; sparks.burst(40, e.x, 2.5, e.z, 7, 1.6, 1.1, 1, .55, .15, 0, 0, .5); sparks.burst(24, e.x, 2, e.z, 4, 2.6, 1.4, .95, .85, .75, 1, -1, 1, .7); break;
    case 'lose': sound.lose(); break;
  }
}
// three cards: the world stands still until one is chosen
function showPick(cards) {
  drag = null; const t0 = performance.now(), own = Object.keys(sim.perks); $('pickT').textContent = own.length ? 'Pick one more' : 'Pick one'; $('cards').innerHTML = cards.map(k => { const c = sim.combo(k), g = TAG[CFG.perks[k].tag]; return `<button data-k="${k}" style="--c:${g[1]}"><canvas width="128" height="128"></canvas><span><b>${CARD[k][0]}</b><small>${CARD[k][1]}</small>${c.length ? `<em>Combo with ${c.map(q => CARD[q][0]).join(', ')}</em>` : ''}</span><i>${g[0]}</i></button>`; }).join('');
  [...$('cards').children].forEach(b => { icon(b.querySelector('canvas').getContext('2d'), 'c_' + b.dataset.k, 64, 64, 60); b.onclick = () => { if (performance.now() - t0 < 380 || mode !== 'play') return; if (sim.choose(b.dataset.k)) { $('pick').hidden = true; slow = Math.max(slow, .35); } }; }); $('pick').hidden = false; sound.prize();
}
const spend = w => { if (mode === 'play' && !sim.choice && sim.spend(w)) { save.seen.used = 1; return true; } if (mode === 'play') sound.no(); };
let endT = 0;
function tick(dt) {
  clock += dt; if (slow > 0) { slow -= dt; dt *= .3; }
  const d0 = sim.dist;
  if (mode === 'play') { const n = Math.max(1, Math.ceil(dt / .017)); for (let i = 0; i < n; i++) sim.step(dt / n); const ev = sim.events.splice(0); for (const e of ev) handle(e);
    if (sim.state !== 'run') { endT += dt; if (sim.state === 'win' && Math.random() < dt * 40) sparks.add(rnd(-5, 5), 9, rnd(-14, 2), rnd(-1, 1), -1, 0, .2, 2.6, ...[[1, .8, .2], [.2, .6, 1], [1, .3, .25], [1, 1, 1]][Math.random() * 4 | 0], 2, 1.5); if (endT > (sim.state === 'win' ? 2.2 : .55)) finish(sim.state === 'win'); } else endT = 0; }
  draw(dt, sim.dist - d0);
}
function draw(dt, shift) {
  const D = sim.dist; sea.material.uniforms.t.value = clock; sea.material.uniforms.d.value = D;
  for (let i = 0; i < 12; i++) put(bridge, i, 0, 0, 24 - i * 12 + D % 12); bridge.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < 5; i++) { const z = ((i * 37 + D * .55) % 185) - 165; put(boats, i, (i % 2 ? 1 : -1) * (11 + (i * 7) % 12), -3 + Math.sin(clock * 1.3 + i) * .12, z, .4 * i + 2.6, 1.5, Math.sin(clock + i) * .05, Math.sin(clock * .9 + i * 2) * .07); } boats.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < 7; i++) { const z = ((i * 29 + D) % 200) - 180; put(rocks, i, (i % 3 ? -1 : 1) * (9.5 + (i * 5) % 9), -3.3, z, i * 2, .9 + (i % 3) * .4); } rocks.instanceMatrix.needsUpdate = true;
  blobs.begin(); glow.begin(); trails.begin(); for (const w of WEAPONS) squads[w]?.begin(); for (const c of foeCrowds) c.begin(); const ice = sim.frost > 0 ? Math.min(1, sim.frost) : 0; for (const c of foeCrowds) c.mesh.material.userData.u.uIce.value = ice;
  // gates
  let n = 0; const G = sim.gates.filter(o => o.z > -100).sort((a, b) => b.z - a.z);
  for (const o of G) { if (n >= panels.length) break; const { b, m } = panels[n], k = (o.took ? 1 + (sim.t - o.took) * 1.4 : 1) + o.hit * .035, sx = o.w / 2.6; paintGate(b, o); put(gates, n++, o.x, 0, o.z, 0, 1, 0, 0, sx); m.visible = true; m.position.set(o.x, .74, o.z + .02 + o.hit * .04); m.scale.set((o.w - .24) * k, k, 1); m.material.color.setScalar(1 + o.hit * .25); if (o.z > -45) blobs.put(o.x + .25, .012, o.z, o.w + .5, .9, 0, .3); }
  gates.count = n; for (; n < panels.length; n++) panels[n].m.visible = false; gates.instanceMatrix.needsUpdate = true;
  n = 0; let cn = 0, rn = 0; for (const o of sim.crates) if (o.z > -100 && n < 8) { const { b, m } = tags[n]; paintTag(b, o); const s = (o.arms ? 2.6 : 1.7) + o.hit * .12 + Math.max(0, -o.z - 14) * .035; m.visible = true; m.scale.set(s, s, 1); m.position.set(o.x, (o.arms ? 2.6 : 2.35) + Math.sin(clock * 3 + o.x) * .05, o.z); n++; put(o.arms ? racks : crates, o.arms ? rn++ : cn++, o.x, 0, o.z, Math.sin(clock * 50) * o.hit * .025, 1.12, -o.hit * .05); blobs.put(o.x + .3, .012, o.z, 2.8, 2.1, 0, .5); }
  crates.count = cn; racks.count = Math.min(6, rn); racks.instanceMatrix.needsUpdate = true; for (; n < 8; n++) tags[n].m.visible = false; crates.instanceMatrix.needsUpdate = true;
  if (mode === 'play' && sim.state === 'run') guide(G);
  // squad
  dashFx = Math.max(0, dashFx - dt); const dk = dashFx / .45; if (dk > 0) for (const u of sim.units) trails.put(u.x - dashDir * 1.1, .5, u.z, .7, 2.6, dashDir > 0 ? -Math.PI / 2 : Math.PI / 2, dk * .8);
  const run = mode === 'title' || (sim.state === 'run' && sim.speed > .2), jump = sim.state === 'win';
  for (const u of sim.units) { const a = sim.t - u.born, pp = a < .3 ? 1 + Math.sin(a / .3 * 3.14) * .45 : 1, sc = pp * Math.min(1, .3 + a * 6), y = jump ? Math.abs(Math.sin(clock * 7 + u.ph)) * .4 : 0; men.put(u.x, y, u.z, Math.max(-.45, Math.min(.45, -(u.vx || 0) * .05)), run ? clock * 13 + u.ph : Math.sin(clock * 4 + u.ph) * .15, Math.max(a < .22 ? .7 * (1 - a / .22) : 0, dk * .55), sc, dk > 0 ? -dashDir * .001 : 0); blobs.put(u.x + .08, .014, u.z - .04, .8, .7, 0, .4); }
  domeHit = Math.max(0, domeHit - dt * 4); dome.visible = sim.shield > 0 && mode !== 'title'; if (dome.visible) { const F = sim.form || { w: 1, l: 1, oz: 0 }; dome.position.set(sim.units.length ? sim.units[0].x : sim.x, 0, F.oz); dome.scale.set(F.w + .55, Math.min(F.w + .55, 1.7), F.l + .55); dome.material.uniforms.k.value = domeHit; }
  const gl = Math.max(0, 1 - (clock - gateT) / .45); if (gl > 0 && mode === 'play') { const r = radius(sim.units.length); glow.put(sim.x, .04, 0, r * 4.2, r * 3.4, 0, gl * 1.1); }
  if (sim.hot > 0 && mode === 'play') { const r = radius(sim.units.length), k = Math.min(1, sim.hot * 1.5) * (sim.hot < 1.5 ? .6 + .4 * Math.sin(clock * 22) : 1); glow.put(sim.x, .045, 0, r * 5.5, r * 4.6, 0, 1.5 * k); for (const u of sim.units) if (Math.random() < dt * 5) sparks.add(u.x, .9, u.z, rnd(-.4, .4), rnd(1.5, 3), .5, .55, .45, 1, rnd(.35, .65), .1, 0, -1); }
  // raiders
  const loud = sim.foes.some(f => f.type === 'drummer' && f.z > -34);
  for (const f of sim.foes) { if (f.z < -108) continue; const T = f.type, s = T === 'mini' ? .5 : f.big ? 1.75 : T === 'ram' || T === 'blob' ? 1 : 1, bat = T === 'bat';
    let ph = f.run ? clock * (T === 'runner' ? 19 : bat ? 15 : T === 'blob' || T === 'mini' ? 6 : 11) * (ice ? .3 : 1) + f.ph : Math.sin(clock * 3 + f.ph) * .35, y = f.run ? 0 : Math.abs(Math.sin(clock * 5 + f.ph)) * .05; if (bat) { y = .75 + Math.sin(clock * 4 + f.ph) * .16; if (!f.run) ph = clock * 9 + f.ph; } if (T === 'ram') { ph = clock * (f.run ? 9 : 5); y = 0; }
    const c = kinds[T] || (f.z > -31 || f.big ? near : far); c.put(f.x, y, f.z, Math.PI + (T === 'ram' ? 0 : (f.vx || 0) * .12), ph, Math.max(f.armor && f.hp > 1 ? .3 : 0, f.hit * (T === 'ram' ? .25 : .7), T === 'archer' && f.cd < .5 && f.run ? .35 : 0), T === 'ram' ? 1.05 : s * (f.armor && f.hp > 1 ? 1.14 : 1) * (.94 + (f.ph % 1) * .12), 0);
    if (f.z > -40) blobs.put(f.x + (bat ? .5 : .14 * s), .013, f.z - .03, T === 'ram' ? 3 : .95 * s, (T === 'ram' ? 1.5 : .72) * s, 0, bat ? .28 : .42);
    if (f.cold > 0 && f.z > -22 && Math.random() < dt * 5) sparks.add(f.x + rnd(-.2, .2), rnd(.4, 1.1), f.z + .2, 0, -.3, 0, .34, .4, .5, .9, 1, 0);
    if (T === 'drummer' && f.z > -40) glow.put(f.x, .05, f.z, 3 + 2.4 * ((clock * 1.6 + f.ph) % 1) * 3, 3 + 2.4 * ((clock * 1.6 + f.ph) % 1) * 3, 0, .7 * (1 - (clock * 1.6 + f.ph) % 1)); }
  if (loud && mode === 'play') sound.drum();
  for (const c of corpses) { c.t += dt; c.vy -= 13 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt + shift; if (c.y < 0 && Math.abs(c.x) < 5.3) { c.y = 0; c.vy *= -.3; c.vx *= .5; c.vz *= .5; c.w *= .5; } c.r += c.w * dt; if (c.type !== 'ram') (c.blue ? men : kinds[c.type] || near).put(c.x, c.y + (c.y0 || 0) * Math.max(0, 1 - c.t * 2), c.z, c.blue ? 0 : Math.PI, c.ph, -Math.min(c.blue ? .45 : 1, c.t * 7), c.s * Math.min(1, (.8 - c.t) * 5), c.r || .01); } corpses = corpses.filter(c => c.t < .8);
  // bolts
  n = 0; let na = 0, nf = 0, ns = 0; for (const a of sim.bolts) { const r = Math.atan2(-a.vx, CFG.boltSpeed), hot = a.fire ? -1.3 : .85;
    if (a.k === 'axe') { if (na < 260) { put(axeM, na++, a.x, .62, a.z, clock * 22 + a.x * 3, 1.15); trails.put(a.x, .5, a.z + (a.back ? -.4 : .4), .7, 1.1, a.back ? Math.PI : 0, a.fire ? -.9 : .5); } }
    else if (a.k === 'flask') { if (nf < 160) { put(flaskM, nf++, a.x, a.y || .6, a.z, 0, 1.25, clock * 14 + a.x0 * 5); if (Math.random() < dt * 40) sparks.add(a.x, a.y || .6, a.z, 0, .3, 0, .5, .3, 1, .5, .12, 0); } }
    else if (a.k === 'lance') { if (ns < 200) { put(spearM, ns++, a.x, .62, a.z, r); trails.put(a.x, .6, a.z + 1.5, .42, 3.4, r, a.fire ? -1.4 : 1); } }
    else if (a.k === 'storm') trails.put(a.x, .6, a.z + .6, .34, 1.7, r, a.fire ? -1.6 : 1.7);
    else if (n < 700) { put(boltM, n++, a.x, .56, a.z, r, a.k === 'scatter' ? .72 : 1); trails.put(a.x - a.vx * .03, .56, a.z + .85, .17, a.k === 'scatter' ? 1.2 : 1.9, r, hot); } }
  for (const [m, c] of [[boltM, n], [axeM, na], [flaskM, nf], [spearM, ns]]) { m.count = c; m.instanceMatrix.needsUpdate = true; }
  // lightning: jagged glowing strips between the raiders it jumps through
  const strip = (x0, z0, x1, z1, y, w, o) => { const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz); bolts2.put((x0 + x1) / 2, y, (z0 + z1) / 2, w, l + .1, Math.atan2(dx, dz), o); };
  bolts2.begin(); for (const c of arcs) { c.t -= dt; const o = Math.max(0, c.t / .13); if (c.sky) { let x = c.p[0][0], z = -11; for (let i = 1; i <= 7; i++) { const nx = i === 7 ? c.p[1][0] : c.p[1][0] + Math.sin(c.s * 9 + i * 5 + clock * 30) * .7, nz = -11 + i * 11 / 7; strip(x, z, nx, nz, .5 + (7 - i) * .75, .5, o * 1.6); x = nx; z = nz; } continue; }
    for (let i = 1; i < c.p.length; i++) { const [ax, az] = c.p[i - 1], [bx, bz] = c.p[i], mx = (ax + bx) / 2 + Math.sin(c.s + i * 7 + clock * 40) * .28, mz = (az + bz) / 2 + Math.cos(c.s * 3 + i * 5) * .2; strip(ax, az, mx, mz, .85, .34, o); strip(mx, mz, bx, bz, .85, .34, o); } } bolts2.end(); arcs = arcs.filter(c => c.t > 0); if (arcs.length > 60) arcs.splice(0, arcs.length - 60);
  for (const q of sim.burn) { glow.put(q.x, .05, q.z, q.r * 2.8, q.r * 2.3, 0, Math.min(1, q.t) * (1 + .25 * Math.sin(clock * 20 + q.x * 9))); if (Math.random() < dt * 14) sparks.add(q.x + rnd(-q.r, q.r) * .7, .15, q.z + rnd(-q.r, q.r) * .6, 0, rnd(1, 2), 0, .55, .45, 1, rnd(.35, .6), .08, 0, -1); }
  // incoming fire: circle on the ground, burning arrow in the air
  circles.forEach((m, i) => { const h = sim.haz.filter(q => q.t > 0)[i]; m.visible = !!h && mode !== 'title'; if (!h) return; m.position.set(h.x, .07, 0); m.scale.setScalar(h.r); m.material.uniforms.k.value = h.t / h.T; m.material.uniforms.c.value.set(h.big ? '#1fb6ff' : '#ff5a1a'); });
  for (const q of shafts) { q.t += dt; const k = q.t / q.T; q.z0 += shift; const x = q.x0 + (q.x1 - q.x0) * k, z = q.z0 * (1 - k), y = .8 + Math.sin(k * Math.PI) * 5; if (k < 1) { sparks.add(x, y, z, 0, 0, 0, 1.3, .16, 1, .5, .12, 0); sparks.add(x, y, z, 0, -.4, 0, .4, .35, 1, .75, .3, 0); } } shafts = shafts.filter(q => q.t < q.T);
  // boss
  const B = sim.boss; if (B && B.z > -112) {
    const { mat: bossMat, g: king, top, head: kh, aL, aR, lL, lR } = GIANTS[B.kind], cold = B.kind === 'storm'; king.visible = true; const t = clock, w = B.warns.filter(q => q.t > 0).sort((p, q) => q.t - p.t)[0], walking = sim.state === 'run', sw = walking ? Math.sin(t * 3.2) : 0; let l = sw * .35, r = -sw * .35, lean = .06, sink = 0;
    if (w) { const k = Math.min(1, w.t / w.T), up = k < .8 ? 1 - (1 - k / .8) ** 3 : 1 - (k - .8) / .2 * 1.4; const v = -2.7 * up; if (w.sky) l = r = v; else w.arm > 0 ? l = v : r = v; lean = -.16 * up; }
    else if (B.slam && sim.t - B.slam < .5) { const k = 1 - (sim.t - B.slam) * 2; lean = .45 * k; l = r = -.9 * k; }
    if (cold && B.sky && !w) { const k = 1 - Math.min(1, Math.abs(B.sky - sim.t) / 1); if (sim.t < B.sky) { l = r = -2.7 * Math.sqrt(k); lean = -.14 * k; } }
    if (B.stun > 0 && B.hp > 0) { const k = Math.min(1, B.stun * 3, (CFG.boss.stun - B.stun) * 6); l = r = .35 * k; lean = .42 * k + Math.sin(t * 5) * .04; if (Math.random() < dt * 30) { const a = t * 5 + (Math.random() * 3 | 0) * 2.1; sparks.add(B.x + Math.cos(a) * 1.1, 4.7, B.z + .6 + Math.sin(a) * .7, 0, .2, 0, .6, .4, 1, .85, .3, 0); } glow.put(B.x, .06, B.z + 1.2, 7, 5.5, 0, 1 + .4 * Math.sin(t * 14)); }
    if (B.hp <= 0) { bossFall = Math.min(1, bossFall + dt * 1.5); lean = -bossFall * 1.45; sink = bossFall ** 2; king.scale.setScalar(1.75 * (bossFall > .95 ? Math.max(.001, king.scale.x / 1.75 - dt * 2.5) : 1)); } else king.scale.setScalar(1.75);
    king.position.set(B.x, Math.abs(sw) * .1, B.z); top.rotation.x = lean; top.position.y = -sink * .5; top.rotation.y = sw * .08; kh.rotation.y = Math.max(-.5, Math.min(.5, (B.x - sim.x) * -.12)); aL.rotation.x = l; aR.rotation.x = r; lL.rotation.x = -sw * .5; lR.rotation.x = sw * .5;
    bossMat.userData.u.uHit.value = Math.max(0, Math.sin(clock * 26)) * B.hit * (B.stun > 0 ? .3 : .09); if (B.hp > 0) { blobs.put(B.x + .5, .016, B.z, 5.2, 3.6, 0, .55); glow.put(B.x, .05, B.z + 1.9, 5, 4, 0, .45 + .12 * Math.sin(t * 9)); if (Math.random() < dt * 22) sparks.add(B.x + rnd(-.5, .5), 2.6, B.z + 1.2, rnd(-.4, .4), rnd(1, 2.5), .4, .22, .9, cold ? .25 : 1, cold ? .8 : .5, cold ? 1 : .12, 0, -1); }
    warns.forEach((m, i) => { const q = B.warns.filter(o => !o.sky)[i]; m.visible = !!q; if (!q) return; const z0 = B.z + 1.2, z1 = 4; m.position.set(q.x, .06 + i * .004, (z0 + z1) / 2); m.scale.set(q.r, 1, (z1 - z0) / 2); m.material.uniforms.k.value = Math.max(0, q.t / q.T); });
    $('hp').style.transform = `scaleX(${Math.max(0, B.hp / B.max)})`;
    { const q = B.safe; safeM.visible = !!q && sim.state === 'run'; if (q) { safeM.position.set(q.x, .055, (B.z + 5.2) / 2); safeM.scale.set(q.r - .12, 1, (2.8 - B.z) / 2); safeM.material.uniforms.k.value = q.t; } }
  } else { safeM.visible = false; GIANTS.fire.g.visible = GIANTS.storm.g.visible = false; for (const m of warns) m.visible = false; }
  for (const c of [blobs, glow, trails, ...foeCrowds]) c.end(); for (const w of WEAPONS) squads[w]?.end();
  sparks.step(dt, shift);
  for (const o of pops) { o.t += dt; const k = o.t / (o.life || 1), v = k < 1; o.s.visible = v; if (v) { const s = o.size * (k < .2 ? .4 + k / .2 * .8 : 1.2 - Math.min(.2, (k - .2) * .6)); o.s.scale.set(s * o.w, s, 1); o.s.position.set(o.x, o.y + k * 1.3, o.z); o.s.material.opacity = Math.min(1, (1 - k) * 3); } }
  // camera
  const a = cam.aspect, bossy = B && B.on ? 1 : 0; camX += (sim.x * .5 + .1 - camX) * Math.min(1, 5 * dt); shake = Math.max(0, shake - dt * 1.9); const q = reduced ? 0 : shake * shake * .5;
  cam.position.set(camX + rnd(-q, q), 12.2 + rnd(-q, q), 10.4 + rnd(-q, q)); cam.lookAt(camX * .8 + .1, 0, -7.2 - (bossy ? 1 : 0)); cam.updateMatrixWorld();
  if (mode !== 'title') { tag($('n'), sim.units.length || null, sim.x, .3, (sim.form ? sim.form.l + sim.form.oz : 0) + .55); $('n').style.setProperty('--r', Math.min(1, sim.rally / CFG.rally(sim.units.length))); $('bar').style.transform = `scaleX(${sim.progress()})`; if (tipT > 0 && (tipT -= dt) <= 0) $('hint').hidden = true; { const f = 1 - sim.dashCd / CFG.dash.cool, el = $('dash'); el.style.setProperty('--f', f); el.classList.toggle('ready', f >= 1); el.classList.toggle('now', f >= 1 && !!sim.boss?.warns.some(w => w.T - w.t < .4 && Math.abs(w.x - sim.x) < w.r + .8)); } { const H = $('hud'), full = sim.ember >= 1; H.style.setProperty('--e', sim.hot > 0 ? sim.hot / CFG.ember.hot : sim.ember); H.classList.toggle('full', full && !sim.choice); H.classList.toggle('hot', sim.hot > 0); H.classList.toggle('fade', sim.hot > 0 && sim.hot < 1.5); H.classList.toggle('stun', full && sim.boss?.stun > 0); const c = '+' + Math.min(CFG.ember.call(sim.units.length), CFG.maxUnits - sim.units.length); if ($('callN').textContent !== c) $('callN').textContent = c; } chips(); }
  rend.render(scene, cam);
}
// short tips, each shown once, the first time that thing appears
function guide(G) {
  const g = G.find(o => !o.done && o.z > -24 && o.z < -8); if (g) g.kind === 'mul' ? teach('mul', 'Shoot the lock to open ×2') : g.kind === 'div' ? teach('div', 'Purple halves your squad. Bolts pass through it') : g.v < 0 ? teach('red', 'Shoot a red gate until it turns blue') : teach('blue', 'Every hit raises the gate number');
  if (sim.crates.some(o => !o.arms && o.z > -26)) teach('crate', 'Break one crate for its power. Dodge the other');
  for (const f of sim.foes) if (f.z > -26) { if (f.type === 'shield') teach('shield', 'Shield raiders soak up bolts'); else if (f.type === 'bomber') teach('bomb', 'Shoot the keg carriers to blow up the horde'); else if (f.type === 'runner') teach('run', 'Runners chase you. Aim at them early'); else if (f.type === 'bat') teach('bat', 'Bats weave. Fire flasks miss them'); else if (f.type === 'blob') teach('blob', 'Jellies split into three'); else if (f.type === 'archer') teach('archer', 'Archers! Step out of the orange circle'); else if (f.type === 'drummer') teach('drum', 'Drummers speed up the horde. Kill them first'); else if (f.type === 'ram') teach('ram', 'Rolling log! Smash it or get out of its way'); }
  if (sim.boss?.on && (save.seen.dash || 0) < 2) teach('dashtip', 'Flick sideways or tap the arrows to dash. Nothing can hurt you mid dash');
  if (sim.crates.some(o => o.arms && o.z > -26)) teach('arms', 'Pick a weapon: shoot one open, the other is lost');
}
function banner(k, n, tier, note) { const el = $('banner'), c = el.querySelector('canvas'), x = c.getContext('2d'); x.clearRect(0, 0, 112, 112); icon(x, k, 56, 56, 52); el.querySelector('span').textContent = PW[k][0] + (n ? ' +' + n : k === 'rapid' ? '!' : '') + (tier > 1 ? ' ' + 'I'.repeat(tier > 3 ? 0 : tier) + (tier > 3 ? 'IV' : '') : ''); el.querySelector('small').textContent = note || PW[k][2] || ''; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); }
function chips() {
  const L = [[sim.weapon, sim.tier > 1 ? ['', '', 'II', 'III', 'IV'][sim.tier] : '', 1]]; if (sim.rate > 1 + .06 * (save.up.fire || 0) + .01) L.push(['rapid', '×' + Math.round(Math.log(sim.rate / (1 + .06 * (save.up.fire || 0))) / Math.log(CFG.power.rapid)), 1]); if (sim.pierce > CFG.pierce) L.push(['pierce', '×' + (sim.pierce - CFG.pierce), 1]); if (sim.shield > 0) L.push(['shield', sim.shield, 1]); if (sim.blast > 0) L.push(['blast', Math.ceil(sim.blast), sim.blast / CFG.power.blast]); if (sim.frost > 0) L.push(['frost', Math.ceil(sim.frost), sim.frost / CFG.power.frost]);
  const box = $('chips'); for (const el of [...box.children]) if (!L.some(l => l[0] === el.dataset.k)) el.remove();
  for (const [k, v, f] of L) { let el = box.querySelector(`[data-k=${k}]`); if (!el) { el = document.createElement('div'); el.dataset.k = k; const c = document.createElement('canvas'); c.width = c.height = 80; icon(c.getContext('2d'), k, 40, 40, 38); el.append(c, document.createElement('span')); el.title = PW[k][0]; box.append(el); } const s = el.lastChild; if (s.textContent !== '' + v) s.textContent = v; el.style.setProperty('--f', f); }
}
const V = new THREE.Vector3(); let W = 0, H = 0;
function tag(el, v, x, y, z) { if (v == null || mode === 'title') { el.style.opacity = 0; return; } V.set(x, y, z).project(cam); el.style.opacity = 1; if (el.textContent !== '' + v) el.textContent = v; const px = (V.x * .5 + .5) * W, free = Math.max(0, Math.min(1, (px - 196) / 30, (W - 112 - px) / 30)), lift = ($('fire').offsetTop || H - 94) - 28; el.style.transform = `translate(${px}px,${Math.min(lift + (H - 36 - lift) * free, (-V.y * .5 + .5) * H)}px) translate(-50%,-50%)`; }
function size() { W = stage.clientWidth; H = stage.clientHeight; const pr = Math.min(devicePixelRatio || 1, [2, 1.6, 1.25, 1, .8][quality]); rend.setPixelRatio(pr); rend.setSize(W, H, false); cam.aspect = W / H; cam.fov = Math.max(44, 2 * Math.atan(Math.tan(.404) * Math.max(1, .47 / cam.aspect)) * 57.3); cam.updateProjectionMatrix(); sparks.u.h.value = H * pr / (2 * Math.tan(cam.fov * Math.PI / 360)); }
new ResizeObserver(size).observe(stage);
// steering: drag anywhere, or arrow keys / A and D
let drag = null; const keys = {};
stage.addEventListener('pointerdown', e => { if (mode !== 'play' || e.target.closest('button')) return; drag = { id: e.pointerId, x: e.clientX, from: sim.tx }; moves = [[e.timeStamp, e.clientX]]; stage.setPointerCapture(e.pointerId); });
stage.addEventListener('pointermove', e => { if (drag && e.pointerId === drag.id) {
  sim.tx = Math.max(-CFG.edge, Math.min(CFG.edge, drag.from + (e.clientX - drag.x) / W * 12));
  // a fast flick is a dash: a fifth of the screen inside 90 ms
  drag.last = e.clientX; moves.push([e.timeStamp, e.clientX]); while (moves.length > 2 && e.timeStamp - moves[0][0] > 90) moves.shift(); const go = e.clientX - moves[0][1];
  if (Math.abs(go) > W * .2 && dash(go)) { drag.x = e.clientX; drag.from = sim.tx; moves = [[e.timeStamp, e.clientX]]; }
} });
const dash = d => mode === 'play' && sim.dash(d);
$('dash').onpointerdown = e => { e.preventDefault(); e.stopPropagation(); if (dash(sim.escape()) && drag) { drag.x = drag.last ?? drag.x; } if (drag) drag.from = sim.tx; };
$('dash').onclick = e => { if (e.detail === 0) dash(sim.escape()); };
for (const [id, w] of [['fire', 'hot'], ['call', 'call']]) { $(id).onpointerdown = e => { e.preventDefault(); e.stopPropagation(); spend(w); }; $(id).onclick = e => { if (e.detail === 0) spend(w); }; }
for (const k of ['pointerup', 'pointercancel']) stage.addEventListener(k, () => drag = null);
addEventListener('keydown', e => { if (mode === 'play' && !e.repeat) { if (sim.choice && '123'.includes(e.key)) $('cards').children[e.key - 1]?.click(); else if (e.key === 'q') spend('hot'); else if (e.key === 'e') spend('call'); } keys[e.key.toLowerCase()] = 1; if (['ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault(); if (e.key === ' ' && mode === 'play' && !e.target.closest('button')) { e.preventDefault(); if (!e.repeat) dash(keys.arrowleft || keys.a ? -1 : keys.arrowright || keys.d ? 1 : sim.escape()); } if (e.key === 'Escape' || e.key === 'p') pause(); }); addEventListener('keyup', e => delete keys[e.key.toLowerCase()]);
const setMute = v => { muted = v; sound.mute(v); $('mute').setAttribute('aria-pressed', v); $('mute').setAttribute('aria-label', v ? 'Turn sound on' : 'Turn sound off'); try { localStorage.setItem('emberbridge-mute', v ? 1 : 0); } catch {} };
function pause() { if (mode === 'play') { mode = 'pause'; $('paused').hidden = false; } else if (mode === 'pause') { mode = 'play'; $('paused').hidden = true; } }
$('go').onclick = play; $('pause').onclick = $('resume').onclick = pause; $('mute').onclick = () => setMute(!muted); setMute(muted);
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') pause(); });
let last = 0, slowT = 0, okT = 0, live = true;
function frame(t) { if (!live) return; requestAnimationFrame(frame); const raw = (t - last) / 1000; last = t; if (raw <= 0 || raw > .5) return; const dt = Math.min(.05, raw);
  const k = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0); if (k && mode === 'play') sim.tx = Math.max(-CFG.edge, Math.min(CFG.edge, sim.tx + k * 9 * dt));
  if (mode === 'play') { slowT = raw > .023 ? slowT + raw : Math.max(0, slowT - raw * 2); if (slowT > 1.2 && quality < 4) { quality++; slowT = 0; if (quality === 3) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; } size(); } }
  if (mode !== 'pause') tick(dt); }
reset(); // title: a squad mid-charge
{ sim.gates = []; sim.crates = []; sim.foes = []; sim.recruit(26); sim.speed = 0; for (let i = 0; i < 60; i++) { sim.units.forEach(u => u.cd = 9); sim.step(1 / 60); }
  for (let i = 0; i < 6; i++) sim.gates.push({ z: -7 - i * 3.4, x: -2.4, w: 3.4, v: [12, 8, 5, 3, 2, 1][i], hit: 0, cap: 99 }); sim.block(12, 330, 2.1, 9, 60); sim.events.length = 0; gateT = -9; $('hint').hidden = true; }
$('campP').textContent = save.level > 1 ? 'Spend your coins, then head back out.' : 'Grow your squad, pick cards that work together, and spend your ember well. Beat the boss.'; shop();
size(); $('load').hidden = true; $('camp').hidden = false; requestAnimationFrame(frame);
window.game = { spend, showPick, save, shop, tick, play, get sim() { return sim; }, get mode() { return mode; }, stop() { live = false; }, info: rend.info, THREE, rend, setQuality(q) { quality = q; size(); } };
