import { runEconomyGame, ECONOMY_CFG } from './srcx/economy-run.js';
import { BOTS } from './srcx/bots.js';
const med=(xs)=>{const s=[...xs].sort((a,b)=>a-b),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2;};
const f=(x)=>Math.round(x).toLocaleString('en-US'), p=(x)=>(x*100).toFixed(1)+'%';
const MODES=[['today',{},null],['new soil/4',{},0.25],['new soil=1 timer',{soilTimerOnly:true},1]];
for(const lifeScale of [1,2,3])for(const bot of ['farmer','network','spreader','saver']){const fires=new Set();for(const [m,o,k] of MODES){
 const R=[],pts={},bst={};
 for(let seed=1;seed<=10;seed++){let st;runEconomyGame(seed,{...ECONOMY_CFG,lifeScale,...o},(s)=>{st=s;BOTS[bot](s);});
  const g=new Map();
  for(const e of st.chainLog){const root=e.path.length===1?(e.event==='neighbor planted'?'plant':e.path[0]):null;
   const key=e.origin==='player'?`${e.runNo}|plant`:`${e.runNo}|${e.path[0]}`;
   const r=g.get(key)??g.set(key,{P:0,B:1,old:0,len:0,n:0,player:e.origin==='player'}).get(key);
   const P=e.gained/e.own,B=k===null?0:e.own-1-0.25*e.soil+k*e.soil;r.P+=P;r.B+=B;r.old+=e.gained;r.len=Math.max(r.len,e.path.length);r.n++;
   const nm=e.name.includes(' x ')?'hybrids':e.name;pts[nm]=(pts[nm]||0)+P;bst[nm]=(bst[nm]||0)+B;}
  const cs=[...g.values()].map(r=>({...r,v:k===null?r.old:r.P*r.B})),V=cs.reduce((a,c)=>a+c.v,0);
  if(k===null&&Math.abs(V-st.vitality)>1)throw Error('mismatch');
  fires.add(seed+':'+st.chainLog.length);const top=cs.reduce((a,c)=>c.v>a.v?c:a,cs[0]);
  const sh=(t)=>cs.filter(t).reduce((a,c)=>a+c.v,0)/(V||1);
  R.push({V,top:top.v/(V||1),tv:top.v,tl:top.len,tn:top.n,tp:top.P,tb:top.B,one:sh(c=>c.len===1),two:sh(c=>c.len===2),three:sh(c=>c.len===3),four:sh(c=>c.len>=4),pl:sh(c=>c.player),maxs:Math.max(...[...st.cells.values()].map(c=>c.soil)),len:Math.max(...cs.map(c=>c.len))});}
 const M=(x)=>med(R.map(r=>r[x])),best=R.reduce((a,r)=>r.V>a.V?r:a);
 const share=(o)=>{const t=Object.values(o).reduce((a,b)=>a+b,0)||1;return Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([n,v])=>n+' '+p(v/t)).join(', ');};
 console.log(`x${lifeScale} ${bot} | ${m} | med ${f(M('V'))} min ${f(Math.min(...R.map(r=>r.V)))} max ${f(best.V)} | steps 1:${p(M('one'))} 2:${p(M('two'))} 3:${p(M('three'))} 4+:${p(M('four'))} | planted ${p(M('pl'))} | top combo med ${p(M('top'))} worst ${p(Math.max(...R.map(r=>r.top)))} | richest soil ${M('maxs')} | longest ${Math.max(...R.map(r=>r.len))}`);
 console.log(`   best game top combo: ${f(best.tp)} pts x ${best.tb.toFixed(1)} = ${f(best.tv)}, ${best.tn} fires ${best.tl} steps | points: ${share(pts)}${k===null?'':' | boost: '+share(bst)}`);}
 console.log('   same games:',fires.size===10);}
