const K=require('../../public/engine.js'),A=require('assert'),D=K.D;
const T0=Date.UTC(2027,0,4,10),d=n=>T0+n*864e5;
// planning
let s=K.fresh();K.answer(s,'בית',true,800,false,false,d(0));A(s.w['בית'].b===3);A(!K.glance(s,'בית'));
K.answer(s,'בית',true,800,false,false,d(4));A(!K.glance(s,'בית'));K.answer(s,'בית',true,800,false,false,d(11));A(K.glance(s,'בית'));
K.answer(s,'בית',false,800,false,false,d(20));A(!K.glance(s,'בית')&&s.w['בית'].b===0);
K.answer(s,'בית',true,500,false,true,d(20));A(s.w['בית'].b===0,'repeat does not count');
s=K.fresh();for(let i=0;i<5;i++)K.answer(s,'לחם',true,800,false,false,d(0));A(s.w['לחם'].g.length===1);
// every exercise: exactly one right option, no double options
let n=0;s=K.fresh();
for(let r=0;r<15;r++)for(const w of K.L){const e=K.exWord(s,w);A(e.opt.length===4,w.he);A(new Set(e.opt.map(x=>x.en)).size===4);A(new Set(e.opt.map(x=>x.tr)).size===4);A(e.opt.filter(x=>x===w||K.sameMeaning(x.en,w.en)).length===1,w.he+e.opt.map(x=>x.en));n++}
for(let i=0;i<5000;i++){const e=K.exLetterWord(s);A(e.opt.length>=2&&e.opt.filter(o=>K.W[o[0]]).length===1);A(new Set(e.opt.map(o=>o[0])).size===e.opt.length);n++}
for(const c of K.CONF)for(const a of c)for(const b of c)if(a<b){const e=K.exLetterWord(s,K.pair(a,b));A(e)}
for(const p of D.P){const e=K.exPeel(p);A(e.opt.length===4&&new Set(e.opt.map(x=>x.e)).size===4,p.w);A(p.parts.join('')===p.w);if(p.k==='p')A(p.w.slice(e.at)===p.parts[p.core],p.w);else A(p.w.slice(0,e.at)===p.parts[0],p.w);n++}
for(const h of D.H)for(const q of h.s){const e=K.exHomo(h,q);A(e.opt.length>=2&&e.opt.filter(o=>o[2]===q[2]).length===1,h.w);A(q[0].split(' ').some(t=>t.replace(/[^א-ת]/g,'').endsWith(h.w)),q[0]);n++}
for(const r of D.R){A(new Set(r.w.map(x=>x[2]+x[3])).size===r.w.length&&new Set(r.w.map(x=>x[3])).size===r.w.length,r.r);A(r.w.length>=3)}
for(const t of D.T)for(const q of t.q){A(q[1].length===3&&new Set(q[1]).size===3,t.t)}
for(const x of[...D.P.map(p=>p.w),...D.W.map(w=>w[0]),...D.R.flatMap(r=>r.w.map(w=>w[0])),...D.S.map(x=>x[0]),...D.T.flatMap(t=>t.x.flat().map(w=>K.strip(w[0])))])A(!/[ךםןףץ][א-ת]/.test(x),'final letter inside a word: '+x);
// half a year of sessions
for(const acc of[1,.85,.5]){s=K.fresh();s.base={wpm:30};let sz=[];for(let i=0;i<180;i++){const t=K.today(s,d(i));sz.push(t.warm.length+t.fresh.length+t.skill.length);A(t.text&&t.skill.length>=3);for(const e of[...t.warm,...t.fresh]){if(!e.w||e.k==='lw')continue;K.answer(s,e.w.he,Math.random()<acc,Math.random()<acc?900:3000,false,false,d(i))}for(const e of t.skill)K.did(s,t.sk,e.p?e.p.w:e.q?e.q[0]:e.r?e.r.r:'x',true);(s.tx[t.text.id]=s.tx[t.text.id]||[]).push({ok:2});K.log(s,400,d(i),true)}
const c=K.counts(s);console.log('accuracy',acc,'after 180 days: at a glance',c.glance,'of',c.total,'| per day max',Math.max(...sz),'| level',K.level(s),'| texts seen',Object.keys(s.tx).length)}
A(K.findWord('והבית').w.he==='בית'&&K.findWord('שבמכונית').w.he==='מכונית');
console.log('ok',n,'exercises checked')
