// Materials, crowds, water and particles.
import * as THREE from 'three';
import MODELS from './models.js';
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
export function geometry(name, only) {
  const m = MODELS[name], p = new Int16Array(bytes(m.p)), q = new Int8Array(bytes(m.q)), c = new Uint8Array(bytes(m.c));
  let ix = new Uint16Array(bytes(m.i));
  const pos = new Float32Array(m.n * 3), nor = new Float32Array(m.n * 3), col = new Float32Array(m.n * 3), gp = new Float32Array(m.n * 2);
  for (let i = 0; i < m.n; i++) {
    for (let k = 0; k < 3; k++) { pos[i * 3 + k] = p[i * 3 + k] / 32767 * m.s; nor[i * 3 + k] = q[i * 4 + k] / 127; col[i * 3 + k] = (c[i * 4 + k] / 255) ** 2; }
    gp[i * 2] = c[i * 4 + 3] / 255; gp[i * 2 + 1] = q[i * 4 + 3];   // glow, body part
  }
  if (only) ix = ix.filter((_, i) => only.includes(gp[ix[i - i % 3] * 2 + 1]));
  const g = new THREE.BufferGeometry(), at = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(a, k));
  at('position', pos, 3); at('normal', nor, 3); at('color', col, 3); at('gp', gp, 2); g.setIndex(new THREE.BufferAttribute(ix, 1));
  return g;
}
// Every crowd member is animated on the GPU: legs, torso, head and cape turn on their own joints.
const POSE = `
attribute vec4 iP; attribute vec4 iA;
void rx(inout vec3 v,float a){float c=cos(a),s=sin(a);v.yz=mat2(c,s,-s,c)*v.yz;}
void ry(inout vec3 v,float a){float c=cos(a),s=sin(a);v.xz=mat2(c,-s,s,c)*v.xz;}
void pose(inout vec3 p,inout vec3 n){
  float t=iA.x,k=gp.y,s=sin(t);
  if(k>.5&&k<2.5){float a=(k<1.5?s:-s)*.85;p.y-=.34;rx(p,a);rx(n,a);p.y+=.34;}
  else if(k>2.5&&k<3.5||k<.5){float a=s*.09;ry(p,a);ry(n,a);}
  else if(k>3.5&&k<4.5){float a=sin(t*2.)*.06;p.y-=.72;rx(p,a);rx(n,a);p.y+=.72;}
  else if(k>7.5&&k<9.5){float a=(k<8.5?-1.:1.)*(sin(t)*.75+.15);p.y-=.55;p.x-=k<8.5?-.14:.14;float c=cos(a),q=sin(a);p.xy=mat2(c,q,-q,c)*p.xy;n.xy=mat2(c,q,-q,c)*n.xy;p.x+=k<8.5?-.14:.14;p.y+=.55;}
  else if(k>9.5&&k<10.5){float q=.16*sin(t*2.);p.y*=1.+q;p.xz*=1.-q*.6;p.x+=sin(t)*p.y*.12;}
  else if(k>10.5){p.y-=.62;rx(p,-t);rx(n,-t);p.y+=.62;}
  else{float d=clamp(.74-p.y,0.,1.);p.z+=d*(.2+.10*sin(t*1.3+p.x*3.-d*4.));p.y+=d*.08;}
  if(k<9.5)p.y+=abs(cos(t))*.07;
  if(iA.w!=0.){p.y-=.5;rx(p,iA.w);rx(n,iA.w);ry(p,iA.w*.6);ry(n,iA.w*.6);p.y+=.5;}
  p*=iA.z; ry(p,iP.w); ry(n,iP.w); p+=iP.xyz;
}`;
export function toon({ rim = .3, ...opts } = {}, crowd = false) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, metalness: 0, ...opts });
  m.userData.u = { uHit: { value: 0 }, uRim: { value: rim }, uIce: { value: 0 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.userData.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 gp; varying float vG;' + (crowd ? 'varying float vF;' + POSE : ''));
    if (crowd) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 pp=position; vec3 objectNormal=normal; pose(pp,objectNormal); vF=iA.y;').replace('#include <begin_vertex>', 'vec3 transformed=pp; vG=gp.x;');
    else s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=gp.x;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG; uniform float uHit,uRim,uIce;' + (crowd ? 'varying float vF;' : ''))
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (crowd ? 'if(vF<0.){float g=dot(diffuseColor.rgb,vec3(.5,.35,.15));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(g*.55+.22),-vF);}' : ''))
      .replace('#include <emissivemap_fragment>', 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25,.62,.95)*(.35+dot(diffuseColor.rgb,vec3(.6))),uIce*.62);\n' + `float rm=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.)*uRim;
        totalEmissiveRadiance+=diffuseColor.rgb*vG*1.5+rm*(diffuseColor.rgb*1.6+vec3(.10,.14,.2));
        totalEmissiveRadiance+=vec3(1.,.95,.85)*(uHit${crowd ? '+max(vF,0.)' : ''})*.75;`);
  };
  m.customProgramCacheKey = () => 'toon' + crowd;
  return m;
}
const dyn = (n, k) => new THREE.InstancedBufferAttribute(new Float32Array(n * k), k).setUsage(THREE.DynamicDrawUsage);
const flush = (o) => { o.g.instanceCount = o.n; for (const b of [o.p, o.a]) { b.clearUpdateRanges(); b.addUpdateRange(0, o.n * 4); b.needsUpdate = true; } o.mesh.visible = o.n > 0; };
export class Crowd {
  constructor(model, max, opts, shadow) {
    const src = geometry(model), g = this.g = new THREE.InstancedBufferGeometry();
    g.index = src.index; for (const k in src.attributes) g.setAttribute(k, src.attributes[k]);
    g.setAttribute('iP', this.p = dyn(max, 4)); g.setAttribute('iA', this.a = dyn(max, 4)); this.max = max; this.n = 0;
    this.mesh = new THREE.Mesh(g, toon(opts, true)); this.mesh.frustumCulled = false; this.mesh.receiveShadow = true;
    if (shadow) {
      const d = new THREE.MeshDepthMaterial(); this.mesh.castShadow = true; this.mesh.customDepthMaterial = d;
      d.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 gp;' + POSE).replace('#include <begin_vertex>', 'vec3 transformed=position; vec3 nn=vec3(0.,1.,0.); pose(transformed,nn);'); };
    }
  }
  begin() { this.n = 0; }
  // phase drives the run cycle; flash above 0 is a white hit, below 0 fades to grey; tumble spins the fallen
  put(x, y, z, r, phase, flash, scale, tumble) { if (this.n >= this.max) return; const i = this.n++ * 4, p = this.p.array, a = this.a.array; p[i] = x; p[i + 1] = y; p[i + 2] = z; p[i + 3] = r; a[i] = phase; a[i + 1] = flash; a[i + 2] = scale; a[i + 3] = tumble; }
  end() { flush(this); }
}
// Flat instanced quads: contact shadows, ground glow and bolt trails.
export class Quads {
  constructor(max, frag, additive) {
    const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, 0, -.5, .5, 0, -.5, .5, 0, .5, -.5, 0, .5]), 3)); g.setIndex([0, 2, 1, 0, 3, 2]);
    g.setAttribute('iP', this.p = dyn(max, 4)); g.setAttribute('iA', this.a = dyn(max, 4)); this.max = max; this.n = 0;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: 'attribute vec4 iP,iA; varying vec2 v; varying float o; void main(){v=position.xz*2.;o=iA.w;vec3 p=vec3(position.x*iA.x,0.,position.z*iA.y);float c=cos(iA.z),s=sin(iA.z);p.xz=mat2(c,-s,s,c)*p.xz;gl_Position=projectionMatrix*viewMatrix*vec4(p+iP.xyz,1.);}',
      fragmentShader: `varying vec2 v; varying float o; void main(){${frag}}` })); this.mesh.frustumCulled = false;
  }
  begin() { this.n = 0; }
  put(x, y, z, w, l, r, o) { if (this.n >= this.max) return; const i = this.n++ * 4, p = this.p.array, a = this.a.array; p[i] = x; p[i + 1] = y; p[i + 2] = z; a[i] = w; a[i + 1] = l; a[i + 2] = r; a[i + 3] = o; }
  end() { flush(this); }
}
export class Sparks {
  constructor(max = 900) {
    this.max = max; this.i = 0; this.d = Array.from({ length: max }, () => ({ l: 0 })); this.u = { h: { value: 800 } };
    const g = new THREE.BufferGeometry(), mk = (n, k) => { const b = new THREE.BufferAttribute(new Float32Array(max * k), k).setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); return b; };
    this.p = mk('position', 3); this.c = mk('col', 4); this.s = mk('sz', 2);
    this.mesh = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec4 col; attribute vec2 sz; varying vec4 c; varying float k; uniform float h; void main(){c=col;k=sz.y;vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(sz.x*h/-m.z,260.);}',
      fragmentShader: `varying vec4 c; varying float k; void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),a,l=1.;
        if(k<.5)a=exp(-r*r*4.)*max(0.,1.-r); else if(k<1.5){a=smoothstep(1.,.7,r);l=.86-.16*p.y;} else a=step(max(abs(p.x),abs(p.y)),.7);
        a*=c.a; if(a<.01)discard; gl_FragColor=vec4(c.rgb*l*a,k<.5?0.:a);}` })); this.mesh.frustumCulled = false;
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
export function water(fog) {
  const m = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, d: { value: 0 }, fog: { value: new THREE.Color(fog) } },
    vertexShader: 'varying vec3 w; varying float f; void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vec4 m=viewMatrix*p;f=-m.z;gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying vec3 w; varying float f; uniform float t,d; uniform vec3 fog;
    vec2 h(vec2 p){p=mod(p,289.);p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*4375.5453);}
    float cell(vec2 p,float s){vec2 i=floor(p),q=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=h(i+g);o=.5+.42*sin(s+6.28*o);float e=length(g+o-q);if(e<a){b=a;a=e;}else if(e<b)b=e;}return b-a;}
    float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i).x,h(i+vec2(1,0)).x,q.x),mix(h(i+vec2(0,1)).x,h(i+vec2(1,1)).x,q.x),q.y);}
    void main(){vec2 p=vec2(w.x,w.z-d);
      float big=n(p*.16+t*.05)*.6+n(p*.4-t*.08)*.4; vec2 q=p*vec2(.42,.75)+vec2(n(p*.5+t*.1),n(p*.45-t*.12))*1.1;
      float e=cell(q,t*.7);
      vec3 c=mix(vec3(.012,.115,.60),vec3(.03,.27,.86),big);
      c+=vec3(.05,.19,.26)*smoothstep(.13,.0,e)*(.35+big);
      c+=vec3(.75,.85,.9)*smoothstep(.05,.0,e)*smoothstep(.62,.8,n(p*.9+t*.25))*.8;
      float x=abs(w.x)-6.05,sh=n(vec2(p.y*.9,t*.5))*.8;
      float foam=smoothstep(.9+sh,.15,x)*(.45+.55*smoothstep(.25,.05,cell(p*1.5,t*1.2)));
      c=mix(c,vec3(.80,.93,1.),clamp(foam,0.,1.)*.85);
      c=mix(c,fog,smoothstep(50.,125.,f)); gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), m); q.position.set(0, -3.1, -70); return q;
}
