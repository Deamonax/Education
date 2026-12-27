import {Sim,radius,price} from '../public/sim.js'; import CFG from '../public/config.js';
const W=2.3, val=(g,s)=>g.kind==='div'?-s.units.length/2:g.kind==='mul'?(g.lock<=0?s.units.length:(s.units.length*2*s.rate*(-g.z/s.speed)>g.lock*1.1?s.units.length*.9:-9)):Math.min(g.cap,g.v+s.units.length*2*s.rate*s.dmg*CFG.gateGain(s.units.length)*Math.max(0,Math.min(25,-g.z)/s.speed-.4));
export const brain=(skill,rng)=>{let memo=new Map(),q=[];return s=>{
  let x=s.tx;const B=s.boss,n=s.units.length;
  const rm=s.foes.find(f=>f.type==='ram'&&f.z>-13&&f.z<1),W0=(B?.warns||[]).filter(w=>w.t>0),close=s.foes.some(f=>f.z>-9&&f.z<0),H0=s.haz.filter(h=>h.t>0&&(h.big||!close));if(W0.length||H0.length&&skill>.3||rm){const R=s.form?.w??radius(n);let best=0,bs=-1e9;for(let c=-3.9;c<=3.9;c+=.3){let k=-Math.abs(c-s.x)*.15;for(const h of H0)k-=Math.max(0,h.r+R*.9-Math.abs(c-h.x))*(h.big?2.5:.35);if(rm)k-=Math.max(0,1.3+R-Math.abs(c-rm.x))*(rm.hp>n*2*s.rate*Math.max(0,-rm.z-3)/6?4:-1);for(const w of W0)k-=Math.max(0,w.r+R-Math.abs(c-w.x))*3;if(k>bs)bs=k,best=c}x=best}
  else{ let fz=-1e9,fx=0,fn=0;for(const f of s.foes)if(f.z<-.2&&f.z>fz)fz=f.z;for(const f of s.foes)if(f.z<-.2&&f.z>fz-2){fx+=f.x;fn++}fx/=fn||1;
    const g=s.gates.filter(g=>!g.done&&g.z>-24),gz=g.length?Math.max(...g.map(a=>a.z)):-1e9,cr=s.crates.filter(w=>w.z>-24&&w.z<-.5).sort((a,b)=>b.z-a.z)[0];
    const cl=s.foes.filter(f=>f.z<-.2&&f.z>-13),off=cl.filter(f=>Math.abs(f.x-s.x)>1.4+radius(n)),soon=Math.min(-gz,-(cr?.z??-99));const mass=cl.length>n*.55+2,leak=off.filter(f=>f.z>-6.5);if(cl.length&&(mass&&soon>4||leak.length>Math.max(0,n*.04)&&soon>3.2)){const l=leak.length&&!mass?leak:cl;x=l.reduce((a,f)=>a+f.x,0)/l.length} else if(g.length&&gz>=(cr?.z??-1e9)){const o=g.filter(a=>a.z===gz);let k=o[0];if(!memo.has(k))memo.set(k,rng()<skill?[...o].sort((a,b)=>val(b,s)-val(a,s))[0]:o[rng()*o.length|0]);const t=memo.get(k);x=t.x;if(o.length===1&&val(t,s)<0)x=-t.x}
    else if(cr){if(!memo.has(cr))memo.set(cr,rng()<skill?(n*2*s.rate*s.dmg*(-cr.z-1)/s.speed>cr.hp?cr.x:-cr.x):cr.x*(rng()<.5?1:-1));x=memo.get(cr)} else if(B?.on)x=B.x; else if(fn)x=fx;}
  q.push(x);const lag=Math.round((skill>.9?.18:.42)*60);s.tx=q.length>lag?q.shift():s.tx}};
const mul=a=>()=>(a=a*16807%2147483647)/2147483647;
export const play=(L,skill,up,seed,lay=seed)=>{const s=new Sim({seed:lay,level:L,up}),b=skill==='still'?()=>{}:skill==='left'?s=>{s.tx=-2.3}:brain(skill,mul(seed*31+7));let k=0;while(s.state==='run'&&s.t<240){b(s);s.step(1/40);s.events.length=0}return s};
export const N=16;
if(process.argv[1].endsWith('bots.mjs')){
 const ups=L=>{const n=Math.max(0,Math.round((L-1)*1.6));return{squad:Math.ceil(n/3),fire:Math.ceil((n-1)/3),dmg:Math.floor(n/3)}};
 for(const L of(process.argv[2]||'1,2,3,5,8,12').split(',').map(Number)){let o=`L${L} `;for(const [nm,sk] of[['expert',1],['average',.7],['random',0],['still','still'],['oneLane','left']]){let w=0,t=0,e=0,d=0,pk=0,cn=0;for(let i=1;i<=N;i++){const s=play(L,sk,ups(L),i*97);w+=s.state==='win';t+=s.t;e+=s.units.length;d+=s.progress();pk+=s.peak;cn+=s.coins()}o+=`| ${nm} ${Math.round(w/N*100)}% t${(t/N)|0} end${(e/N)|0} pk${(pk/N)|0} far${(d/N*100)|0}% $${(cn/N)|0} `}console.log(o)}
}
