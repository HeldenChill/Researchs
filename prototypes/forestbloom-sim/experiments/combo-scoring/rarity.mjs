// Every (hand card, free cell) option on sampled boards: how rare is each kind of combo, and what does it pay (new rule, soil/4)?
import { runEconomyGame, ECONOMY_CFG } from './srcx/economy-run.js';
import { BOTS } from './srcx/bots.js';
import { cloneState } from './srcx/agent.js';
import { canPlace } from './srcx/board.js';
import { play } from './srcx/economy.js';
const med=(xs)=>{if(!xs.length)return 0;const s=[...xs].sort((a,b)=>a-b),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2;};
const mean=(xs)=>xs.reduce((a,b)=>a+b,0)/(xs.length||1);
const f=(x)=>x<10?x.toFixed(2):Math.round(x).toLocaleString('en-US');
const L=(n)=>n>=6?'6+':String(n), W=(n)=>n<=1?'a 1':n<=4?'b 2-4':n<=9?'c 5-9':n<=19?'d 10-19':n<=39?'e 20-39':'f 40+';
for(const lifeScale of [1,2]){
 const opts=[];let boards=0;const has={};const t0=Date.now();
 for(const bot of ['farmer','network','spreader','saver'])for(let seed=1;seed<=10;seed++)runEconomyGame(seed,{...ECONOMY_CFG,lifeScale},(s)=>{
  if(s.season%5===4){const id=boards++;const seen=new Set();
   s.hand.forEach((_,index)=>{for(const c of [...s.cells.values()]){if(!canPlace(s,c.x,c.y))continue;const k=cloneState(s);k.chainLog=[];play(k,{from:'hand',index,x:c.x,y:c.y});
    let P=0,B=1,len=0;const trees=new Set();for(const e of k.chainLog){P+=e.gained/e.own;B+=e.own-1;len=Math.max(len,e.path.length);trees.add(e.cell);}
    opts.push({id,len,n:k.chainLog.length,trees:trees.size,P,B,v:P*B});seen.add(len);}});
   const m=Math.max(0,...seen);for(let l=1;l<=m;l++)has[l]=(has[l]||0)+1;}
  BOTS[bot](s);});
 const N=opts.length;console.log(`\n=== life x${lifeScale}: ${boards} boards, ${N} options, ${Math.round((Date.now()-t0)/1000)} s`);
 console.log('boards where some option reaches at least L steps:',Object.entries(has).map(([l,n])=>l+':'+(100*n/boards).toFixed(1)+'%').join(' '));
 const table=(name,key,set=opts)=>{console.log('-- '+name);const g={};for(const o of set)(g[key(o)]??=[]).push(o);
  for(const k of Object.keys(g).sort()){const a=g[k],c=a.length/N,v=a.map(o=>o.v);console.log(`${k.padEnd(16)} n ${String(a.length).padStart(6)} boards ${new Set(a.map(o=>o.id)).size} chance ${(c*100).toFixed(3)}% 1 in ${f(1/c)} | mean V ${f(mean(v))} median ${f(med(v))} | chance x mean ${f(c*mean(v))} | mean fires ${f(mean(a.map(o=>o.n)))} trees ${f(mean(a.map(o=>o.trees)))} | per tree median ${f(med(a.map(o=>o.v/Math.max(1,o.trees))))}`);}};
 table('steps',o=>L(o.len));table('fires',o=>o.n?W(o.n):'0');table('fires then steps',o=>W(o.n)+' / '+L(o.len),opts.filter(o=>o.len>=2));
}
