// Materials, ground, sky, glow and particles.
import * as THREE from 'three';
import MODELS from './models.js';
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
const parsed = {}, made = {};
const parse = name => parsed[name] ||= (() => {
  const m = MODELS[name], p = new Int16Array(bytes(m.p)), q = new Int8Array(bytes(m.q)), c = new Uint8Array(bytes(m.c)), ix = new Uint16Array(bytes(m.i));
  const pos = new Float32Array(m.n * 3), nor = new Float32Array(m.n * 3), col = new Float32Array(m.n * 3), gp = new Float32Array(m.n * 2);
  for (let i = 0; i < m.n; i++) {
    for (let k = 0; k < 3; k++) { pos[i * 3 + k] = p[i * 3 + k] / 32767 * m.s; nor[i * 3 + k] = q[i * 4 + k] / 127; col[i * 3 + k] = (c[i * 4 + k] / 255) ** 2; }
    gp[i * 2] = c[i * 4 + 3] / 255; gp[i * 2 + 1] = q[i * 4 + 3];   // glow, body part
  }
  return { n: m.n, ix, a: { position: [pos, 3], normal: [nor, 3], color: [col, 3], gp: [gp, 2] } };
})();
// the whole model, or only the triangles of one body part moved so that its joint sits at the origin
export function geometry(name, only, at = [0, 0, 0]) {
  const key = name + (only ?? '') + at; if (made[key]) return made[key]; const m = parse(name), g = new THREE.BufferGeometry(), gp = m.a.gp[0]; let ix = m.ix, map = null;
  if (only) { ix = ix.filter((_, i) => only.includes(gp[m.ix[i - i % 3] * 2 + 1])); const seen = new Map(); ix = ix.map(v => { let k = seen.get(v); if (k === undefined) seen.set(v, k = seen.size); return k; }); map = [...seen.keys()]; }
  for (const k in m.a) { let [a, w] = m.a[k]; if (map) { const b = new Float32Array(map.length * w); map.forEach((v, i) => { for (let q = 0; q < w; q++) b[i * w + q] = a[v * w + q]; }); a = b; } g.setAttribute(k, new THREE.BufferAttribute(a, w)); }
  g.setIndex(new THREE.BufferAttribute(ix, 1)); if (only) g.translate(-at[0], -at[1], -at[2]); return made[key] = g;
}
// shared by every material: metres run, time, place, evening (0..1), and whether we draw into the glow pass
export const U = { uD: { value: 0 }, uT: { value: 0 }, uTh: { value: new THREE.Vector4(1, 0, 0, 0) }, uNight: { value: 0 }, uLin: { value: 1 } };
const NOISE = `
float h21(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;
// the ground is painted by the shader, so it stays sharp close by and calm far away
const PAT = {
  road: `float near=1.-smoothstep(10.,42.,-vV);float g=vn(q*22.)*.5+vn(q*7.)*.3+vn(q*vec2(.9,.35))*.7;c*=1.+(g-.72)*.16*(near+.3);
    float lane=abs(abs(mod(q.x+1.05,2.1)-1.05)-.52);c*=1.-.09*smoothstep(.22,.05,lane)*(1.-uTh.z*.5);
    float zy=mod(q.y+20.,86.);float zeb=step(zy,2.6)*step(.5,fract(q.x*.95+.25))*step(abs(q.x),3.2);c=mix(c,vec3(.92,.88,.80),zeb*(.8-.25*vn(q*9.))*(1.-uTh.z));
    vec2 mh=vec2(q.x-.55*sign(fract(floor(q.y/31.)*.5)-.25)*2.,mod(q.y,31.)-15.);float r=length(mh);c*=1.-.35*smoothstep(.46,.43,r)*(.65+.35*step(.5,fract((mh.x+mh.y)*5.)))*near;
    c=mix(c,vec3(.93,.72,.42),uTh.z*smoothstep(.55,.95,vn(q*vec2(.8,.3)+3.)*.7+smoothstep(2.2,3.6,abs(q.x))*.55)*.55);`,
  walk: `float near=1.-smoothstep(8.,34.,-vV);vec2 t=vec2(q.x*1.25,q.y*.84);t.y+=.5*mod(floor(t.x),2.);vec2 f=abs(fract(t)-.5);float gr=smoothstep(.44,.485,max(f.x,f.y));c*=1.+(h21(floor(t))-.5)*.16*(near*.8+.2);c*=1.-.3*gr*near;c*=.95+.1*vn(q*6.);`,
  land: `float near=1.-smoothstep(12.,60.,-vV);float n=vn(q*.5)*.6+vn(q*2.3)*.4;vec3 gr=c*(.86+.3*n);gr*=1.+.09*(step(.5,fract(q.y*.12+q.x*.05))-.5);gr*=1.+(vn(q*vec2(26.,9.))-.5)*.34*near;
    vec2 fc=floor(q*1.5);float fh=h21(fc);vec2 fp=fract(q*1.5)-.5-(vec2(h21(fc+7.),h21(fc+3.))-.5)*.6;float fl=smoothstep(.13,.09,length(fp))*step(.8,fh)*near;gr=mix(gr,fh>.93?vec3(1.,.45,.62):fh>.87?vec3(1.,.8,.2):vec3(1.),fl);
    vec3 sd=c*(.95+.1*n)*(1.+.055*sin(q.y*7.+vn(q*.9)*9.)*near)*(1.+(vn(q*30.)-.5)*.14*near);c=mix(gr,sd,uTh.z);`,
  sea: `float w=vn(q*vec2(.35,.7)+uT*vec2(.25,.5))+vn(q*vec2(.8,1.6)-uT*vec2(.35,.2))*.6;float shore=q.x-12.+sin(q.y*.35+uT*.8)*.7;c=mix(vec3(.10,.62,.66),c,smoothstep(0.,16.,shore));c+=vec3(.16,.2,.2)*smoothstep(1.02,1.2,w);c=mix(c,vec3(1.),smoothstep(.75,.0,abs(shore-.9+.5*w))*.85);c=mix(c,vec3(1.),smoothstep(.3,.0,abs(shore-4.2-sin(uT*.6+q.y*.2)+w))*.35);`,
};
export function toon({ rim = .3, pat = '', ...opts } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, metalness: 0, ...opts });
  m.userData.u = { uHit: { value: 0 }, uRim: { value: rim }, ...U };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.userData.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 gp; varying float vG,vV; varying float vK; varying vec3 vL; varying float vI;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=gp.x;vK=gp.y;vL=position;vI=0.;\n#ifdef USE_INSTANCING\nvI=instanceMatrix[3].x;\n#endif')
      .replace('#include <project_vertex>', '#include <project_vertex>\n{float bz=mvPosition.z;vV=bz;mvPosition.y-=bz*bz*.0021;gl_Position=projectionMatrix*mvPosition;}');   // the world curves away
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG,vV,vK,vI; varying vec3 vL; uniform float uHit,uRim,uD,uT,uNight; uniform vec4 uTh;' + NOISE)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (pat ? `{vec2 q=vec2(vL.x,uD-vL.z);vec3 c=diffuseColor.rgb;${PAT[pat]}diffuseColor.rgb=c;}` : ''))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=roughness;' + (pat ? '' : 'if(vK>19.5){if(vK<20.5||vK>22.5)roughnessFactor=.09;else if(vK<21.5)roughnessFactor=.24;else roughnessFactor=.24;}'))
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=metalness;' + (pat ? '' : 'if(vK>21.5&&vK<22.5)metalnessFactor=.72;'))
      .replace('#include <emissivemap_fragment>', `float rm=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.)*uRim;
        totalEmissiveRadiance+=diffuseColor.rgb*vG*(1.7+uNight*1.6)+rm*(diffuseColor.rgb*1.7+vec3(.12,.15,.2)+vec3(.5,.16,.05)*uNight);
        totalEmissiveRadiance+=vec3(1.,.95,.85)*uHit*.75;
        ${pat ? '' : 'if(vK>22.5){float on=step(.34,h21(floor(vec2(vL.z*.62+7.,vL.y*.55))+floor(vI)));totalEmissiveRadiance+=mix(vec3(0.),vec3(1.5,.86,.34)*(.75+.35*fract(vL.y*.55)),uNight*on);diffuseColor.rgb*=1.-.6*uNight;}'}`);
  };
  m.customProgramCacheKey = () => 'toon' + pat;
  return m;
}
const dyn = (n, k) => new THREE.InstancedBufferAttribute(new Float32Array(n * k), k).setUsage(THREE.DynamicDrawUsage);
const flush = (o) => { o.g.instanceCount = o.n; for (const b of [o.p, o.a]) { b.clearUpdateRanges(); b.addUpdateRange(0, o.n * 4); b.needsUpdate = true; } o.mesh.visible = o.n > 0; };
// Flat instanced quads: contact shadows, ground glow and bolt trails.
export class Quads {
  constructor(max, frag, additive) {
    const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, 0, -.5, .5, 0, -.5, .5, 0, .5, -.5, 0, .5]), 3)); g.setIndex([0, 2, 1, 0, 3, 2]);
    g.setAttribute('iP', this.p = dyn(max, 4)); g.setAttribute('iA', this.a = dyn(max, 4)); this.max = max; this.n = 0;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: 'attribute vec4 iP,iA; varying vec2 v; varying float o; void main(){v=position.xz*2.;o=iA.w;vec3 p=vec3(position.x*iA.x,0.,position.z*iA.y);float c=cos(iA.z),s=sin(iA.z);p.xz=mat2(c,-s,s,c)*p.xz;vec4 m=viewMatrix*vec4(p+iP.xyz,1.);m.y-=m.z*m.z*.0021;gl_Position=projectionMatrix*m;}',
      uniforms: { uLin: U.uLin }, fragmentShader: `varying vec2 v; varying float o; uniform float uLin; void main(){${frag} if(uLin>.5)gl_FragColor.rgb=pow(max(gl_FragColor.rgb,0.),vec3(2.2));}` })); this.mesh.frustumCulled = false;
  }
  begin() { this.n = 0; }
  put(x, y, z, w, l, r, o) { if (this.n >= this.max) return; const i = this.n++ * 4, p = this.p.array, a = this.a.array; p[i] = x; p[i + 1] = y; p[i + 2] = z; a[i] = w; a[i + 1] = l; a[i + 2] = r; a[i + 3] = o; }
  end() { flush(this); }
}
export class Sparks {
  constructor(max = 900) {
    this.max = max; this.i = 0; this.d = Array.from({ length: max }, () => ({ l: 0 })); this.u = { h: { value: 800 }, uLin: U.uLin };
    const g = new THREE.BufferGeometry(), mk = (n, k) => { const b = new THREE.BufferAttribute(new Float32Array(max * k), k).setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); return b; };
    this.p = mk('position', 3); this.c = mk('col', 4); this.s = mk('sz', 2);
    this.mesh = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec4 col; attribute vec2 sz; varying vec4 c; varying float k; uniform float h; void main(){c=col;k=sz.y;vec4 m=viewMatrix*vec4(position,1.);m.y-=m.z*m.z*.0021;gl_Position=projectionMatrix*m;gl_PointSize=min(sz.x*h/-m.z,260.);}',
      fragmentShader: `varying vec4 c; varying float k; uniform float uLin; void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),a,l=1.;
        if(k<.5)a=exp(-r*r*4.)*max(0.,1.-r); else if(k<1.5){a=smoothstep(1.,.7,r);l=.86-.16*p.y;} else if(k<2.5)a=step(max(abs(p.x),abs(p.y)),.7); else if(k<3.5){float t=mod(atan(p.x,-p.y)+.6283,1.2566)/1.2566,w=abs(t*2.-1.);float e=1./mix(1.05,2.5,w);a=smoothstep(e,e-.1,r);l=1.15;} else if(k>4.5){a=smoothstep(1.,.1,r);l=1.;} else {vec2 h=vec2(p.x,-p.y+.12)*1.32;float f=h.x*h.x+h.y*h.y-1.;a=smoothstep(.06,-.06,f*f*f-h.x*h.x*h.y*h.y*h.y);}
        a*=c.a; if(a<.01)discard; vec3 cc=c.rgb*l;if(uLin>.5)cc=pow(cc,vec3(2.2))*(k<.5?1.5:1.);gl_FragColor=vec4(cc*a,k<.5?0.:a);}` })); this.mesh.frustumCulled = false;
  }
  // kind: 0 glow, 1 dust puff, 2 chip or confetti
  add(x, y, z, vx, vy, vz, size, life, r, g, b, kind = 0, grav = 0, grow = 0, a = 1) { Object.assign(this.d[this.i = (this.i + 1) % this.max], { x, y, z, vx, vy, vz, size, l: life, m: life, r, g, b, kind, grav, grow, a }); }
  burst(n, x, y, z, sp, size, life, r, g, b, kind, grav = 0, grow = 0, a = 1) { for (let i = 0; i < n; i++) { const t = Math.random() * 6.28, u = Math.random(), v = sp * (.4 + Math.random() * .8), f = v * (1 - u * .5); this.add(x, y, z, Math.cos(t) * f, u * v, Math.sin(t) * f, size * (.6 + Math.random() * .7), life * (.6 + Math.random() * .6), r, g, b, kind, grav, grow, a); } }
  step(dt, shift) {
    const P = this.p.array, C = this.c.array, S = this.s.array;
    for (let i = 0; i < this.max; i++) {
      const o = this.d[i]; if (o.l <= 0) { C[i * 4 + 3] = 0; S[i * 2] = 0; continue; }
      o.l -= dt; o.vy -= o.grav * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt + shift;
      if (o.grav > 0 && o.y < .05 && Math.abs(o.x) < 5) { o.y = .05; o.vy *= -.35; o.vx *= .6; o.vz *= .6; }
      const k = Math.max(0, o.l / o.m); P[i * 3] = o.x; P[i * 3 + 1] = o.y; P[i * 3 + 2] = o.z; C[i * 4] = o.r; C[i * 4 + 1] = o.g; C[i * 4 + 2] = o.b; C[i * 4 + 3] = Math.min(1, k * 2) * o.a; S[i * 2] = o.size * (1 + (1 - k) * o.grow); S[i * 2 + 1] = o.kind;
    }
    this.p.needsUpdate = this.c.needsUpdate = this.s.needsUpdate = true;
  }
}

// Sky: a gradient dome with painted clouds, hills, a low sun and stars.
export class Sky {
  constructor() {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 512; const g = c.getContext('2d'); let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    // red = light, alpha = how much cloud; every cloud is a heap of round puffs with a flat, darker belly
    const cloud = (x, y, k) => { const P = []; const n = 7 + r() * 5 | 0; for (let i = 0; i < n; i++) { const q = i / (n - 1) * 2 - 1, R = k * (.42 + .5 * (1 - q * q)) * (.8 + r() * .4); P.push([x + q * k * 2.1, y - R * .62 - r() * k * .18, R]); }
      g.save(); g.beginPath(); g.rect(0, 0, 2048, y); g.clip(); for (const [dy, L] of [[0, 150], [-.13, 195], [-.27, 235], [-.4, 255]]) for (const [a, b, R] of P) for (const w of [-2048, 0, 2048]) { const q = R * (1 + dy * .55); g.fillStyle = `rgb(${L},${L},${L})`; g.beginPath(); g.arc(a + w - R * dy * .35, b + R * dy * .5, q, 0, 7); g.fill(); } g.restore(); };
    for (let i = 0; i < 11; i++) cloud(i * 186 + r() * 90, 470 - r() * 70, 13 + r() * 13); for (let i = 0; i < 12; i++) cloud(i * 171 + r() * 90, 360 - r() * 120, 26 + r() * 26); for (let i = 0; i < 5; i++) cloud(i * 410 + r() * 200, 170 - r() * 80, 44 + r() * 22);
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
    const C = v => ({ value: new THREE.Color(v) }); this.u = { top: C('#1f8fff'), mid: C('#8fdcff'), hill: C('#7fc3b8'), hill2: C('#a5d8dc'), lit: C('#ffffff'), shade: C('#b9c9ee'), sunC: C('#fff2c4'), sunP: { value: new THREE.Vector3(.3, .5, -1).normalize() }, big: { value: 0 }, map: { value: t }, t: U.uT, hills: { value: 1 }, uLin: U.uLin };
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(140, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: this.u, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 p;uniform vec3 top,mid,hill,hill2,lit,shade,sunC,sunP;uniform float big,t,hills;uniform sampler2D map;${NOISE}
      void main(){vec3 d=normalize(p);float e=d.y,az=atan(d.x,-d.z);vec3 c=mix(mid,top,pow(smoothstep(-.06,.75,e),.62));
        float sd=max(dot(d,sunP),0.);c+=sunC*(pow(sd,9.)*.28+pow(sd,60.)*.35)*(1.-big*.35);c=mix(c,sunC*(1.5-big*.35),smoothstep(.9962-.0014*big,.9968-.0013*big,sd));
        if(big>.01&&e>.02){vec2 sp=vec2(az,e)*46.,ci=floor(sp);float h=h21(ci);float st=smoothstep(.12,.0,length(fract(sp)-.5-(vec2(h21(ci+3.),h21(ci+9.))-.5)*.6))*step(.86,h)*(.6+.4*sin(t*2.+h*90.));c+=st*big*smoothstep(.12,.5,e)*vec3(1.,.95,1.1);}
        float v=clamp((e+.03)/.92,0.,1.);if(e>-.03){vec4 k=texture2D(map,vec2(az/6.2832+t*.0011,sqrt(v)*.98+.01));vec3 cl=mix(shade,lit,smoothstep(.5,1.,k.r/max(k.a,.01)));cl+=sunC*pow(sd,6.)*.25;c=mix(c,cl,k.a*.93*smoothstep(-.03,.03,e));}
        float h1=-.045+.022*sin(az*7.)+.014*sin(az*17.+1.),h2=-.085+.02*sin(az*11.+2.)+.01*sin(az*29.);c=mix(c,hill2,smoothstep(.004,-.004,e-h1)*hills*.8);c=mix(c,hill,smoothstep(.004,-.004,e-h2)*hills*.85);c=mix(c,mid,smoothstep(-.07,-.2,e));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); this.mesh.renderOrder = -10; this.mesh.frustumCulled = false;
  }
}
// Glow: draw the world in full light range, blur what is brighter than white, add it back.
export class Glow {
  constructor(rend) {
    this.r = rend; this.ok = rend.extensions.has('EXT_color_buffer_float') || rend.extensions.has('EXT_color_buffer_half_float'); this.k = 1; const T = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...o });
    if (this.ok) { this.a = T({ samples: 4, depthBuffer: true }); this.b = [T(), T(), T(), T()]; }
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const mat = (f, u, x = {}) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { m: { value: null }, s: { value: new THREE.Vector2() }, ...u }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;uniform sampler2D m;uniform vec2 s;' + f, ...x });
    this.pick = mat('void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=(vec2(float(i-(i/2)*2),float(i/2))-.5)*2.*s;c+=min(texture2D(m,v+o).rgb,vec3(6.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.15,2.,l),1.);}', {}); this.pick.toneMapped = false;
    this.blur = mat('void main(){vec3 c=texture2D(m,v).rgb*.227;c+=(texture2D(m,v+s*1.385).rgb+texture2D(m,v-s*1.385).rgb)*.316;c+=(texture2D(m,v+s*3.231).rgb+texture2D(m,v-s*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}', {}); this.blur.toneMapped = false;
    this.mix = mat(`uniform sampler2D b1,b2;uniform float k,w;void main(){vec2 d=v-.5;vec3 c=texture2D(m,v).rgb;if(w>.01){vec2 o=(v-vec2(.5,.42))*w*.017;float e=smoothstep(.12,.6,length(v-vec2(.5,.36)));o*=e;c=(c+texture2D(m,v-o).rgb+texture2D(m,v-o*2.).rgb+texture2D(m,v-o*3.).rgb)*.25;}
      c+=(texture2D(b1,v).rgb*.55+texture2D(b2,v).rgb*.6)*k;float l=dot(c,vec3(.3,.55,.15));c=max(mix(vec3(l),c,1.1),0.);c*=1.-dot(d,d)*.34;gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`, { b1: { value: null }, b2: { value: null }, k: { value: .8 }, w: { value: 0 } });
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mix); this.q.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.q);
  }
  size(w, h) { if (!this.ok) return; w = Math.max(8, w | 0); h = Math.max(8, h | 0); this.a.setSize(w, h); this.b[0].setSize(w >> 2, h >> 2); this.b[1].setSize(w >> 2, h >> 2); this.b[2].setSize(w >> 4, h >> 4); this.b[3].setSize(w >> 4, h >> 4); }
  pass(mat, from, to, x, y) { mat.uniforms.m.value = from.texture; mat.uniforms.s.value.set(x / from.width, y / from.height); this.q.material = mat; this.r.setRenderTarget(to); this.r.render(this.sc, this.cam); }
  draw(scene, cam, on, speed = 0) {
    on = on && this.ok; U.uLin.value = on ? 1 : 0; const r = this.r; if (!on) { r.setRenderTarget(null); return r.render(scene, cam); }
    const auto = r.shadowMap.autoUpdate; r.setRenderTarget(this.a); r.render(scene, cam); r.shadowMap.autoUpdate = false; const [a, b, c, d] = this.b; this.pass(this.pick, this.a, a, 1, 1); this.pass(this.blur, a, b, 1, 0); this.pass(this.blur, b, a, 0, 1); this.pass(this.blur, a, d, 2, 0); this.pass(this.blur, d, c, 0, 1.4); this.pass(this.blur, c, d, 1.4, 0); this.pass(this.blur, d, c, 0, 1.4);
    const u = this.mix.uniforms; u.m.value = this.a.texture; u.b1.value = a.texture; u.b2.value = c.texture; u.w.value = speed; this.q.material = this.mix; r.setRenderTarget(null); r.render(this.sc, this.cam); r.shadowMap.autoUpdate = auto;
  }
}
export const names = Object.keys(MODELS), preload = parse;
