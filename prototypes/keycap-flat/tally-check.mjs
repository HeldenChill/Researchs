// Checks that the told score and deaths match the simulator: hand-worked cases, then random boards. About a second.
import assert from 'node:assert/strict';
import {KINDS,START,pure,plant,year,childrenOf} from './src/forest.js';
import {story,flow,birthClock,heardIn} from './src/tally.js';

const near=(a,b,note)=>assert.ok(Math.abs(a-b)<1e-6,(note||'')+' '+a+' is not '+b),empty=()=>Array(36).fill(null),dry=()=>Array(36).fill(0),kind=name=>KINDS.findIndex(k=>k.name.endsWith(name));
const alive=(b,i)=>!!b[i]&&!b[i].dead,touch=(a,b)=>a!==b&&Math.max(Math.abs(a%6-b%6),Math.abs(Math.floor(a/6)-Math.floor(b/6)))<=1;
const T=(name,more)=>({...pure(kind(name)),age:1,worn:0,...more}),at=(cells,ground={})=>{const b=empty(),d=dry();for(const i in cells)b[i]=cells[i];for(const i in ground)d[i]=ground[i];return [b,d]};
const put=(b,i,card)=>{const n=[...b];n[i]={...card,age:0,worn:0};return n};
{
  // Birch beside Aspen: the page's example. Aspen wakes 15 trees, 1743.75 points (worked out in forest-check.mjs). Until 2026-12-26 also two Lindens, whose births woke a Cypress.
  const {board,soil}=START,now=put(board,32,pure(1)),[step]=plant(board,soil,32,pure(1),1).steps,beats=story(step,now),times=beats.filter(b=>b.type==='times');
  assert.deepEqual(beats.filter(b=>b.type==='wake').map(b=>b.cells.length),[1,15]);assert.equal(times.at(-1).i,31);assert.equal(times.at(-1).own,2.5);assert.equal(times.at(-1).result,1744);
  assert.deepEqual(times.at(-1).parts,[{name:'dirt',add:.5,from:31},{name:'boost',add:.5,from:24},{name:'boost',add:.5,from:32}]);
  assert.equal(beats.filter(b=>b.type==='total').length,1);assert.equal(beats.find(b=>b.type==='total').add,1744);
  const {waves,roots}=flow(step,now);assert.equal(roots.length,1);near(roots[0].value,1743.75);assert.equal(waves.at(-1)[0].i,31);
  for(const c of waves.flat())near(c.from.reduce((a,p)=>a+p.n,0)+c.absorbed,c.sum);
}
{
  // Fig takes two years, and later the last ones. Walnut asks a year of the tree it wakes.
  const told=(cells,ground)=>{const [b,d]=at(cells,ground);return story(year(b,d,1).steps[0],b).filter(x=>x.type!=='wake')};
  assert.deepEqual(told({14:T('Fig'),15:T('Oak',{age:3})}),[{type:'pay',s:kind('Fig'),cells:[{i:14,n:30}],add:30,sum:30,into:undefined},{type:'total',add:30}]);
  assert.deepEqual(told({14:T('Fig'),15:T('Oak',{age:8,worn:2,wait:2})}).at(-1),{type:'death',how:'kill',cells:[15],by:[14],add:80});
  assert.deepEqual(told({14:T('Walnut'),15:T('Oak',{age:11,wait:2}),35:T('Yew',{age:11})}).filter(b=>b.type==='death'),[{type:'death',how:'toll',cells:[15],by:[14],add:0},{type:'death',how:'age',cells:[35],by:[],add:0}]);
  assert.deepEqual(told({14:T('Walnut'),15:T('Sequoia',{age:4,wait:2})},{15:2}).filter(b=>b.type!=='pay').map(b=>[b.type,b.result??b.add]),[['close',undefined],['total',60]],'Walnut collects without a multiplier of its own');
}
// All births of a turn take two seconds at most, however many groups they come in. Every group ends with a whole landing.
let crowded=0;
const clocked=steps=>{
  const {groups,land,gap}=birthClock(steps),took=groups.reduce((t,k)=>t+(k-1)*gap+land,0);if(groups.length>1)crowded++;
  assert.ok(took<=2000+1e-6,groups.join('+')+' births take '+Math.round(took)+' ms');assert.ok(gap>0&&gap<=360&&land>0&&land<=900,[gap,land].join());
  if(groups.length<2)assert.equal(land,900,'one group is told at full length');
};
// Groups are rare on a real board since trees breed only at the year's end: every mix of up to 12 of each sort, by hand.
const births=(n,more)=>Array.from({length:n},()=>more);
for(let a=0;a<=12;a++)for(let b=0;b<=12;b++)for(let c=0;c<=12;c+=3)clocked([{births:[...births(a,{forced:true}),...births(b,{forced:false})]},{births:births(c,{free:true,forced:true})}]);
const cards=[...KINDS.keys()].map(pure);for(let a=0;a<14;a++)for(let b=a+1;b<14;b++)cards.push(...childrenOf(pure(a),pure(b)));
let seed=23,paid=0,deaths=0,deep=0,pieces=0,shared=0;const calls={};const rnd=n=>(seed=seed*16807%2147483647)%n;
for(let n=0;n<400;n++){
  const card=()=>rnd(2)?cards[rnd(14)]:cards[rnd(cards.length)],board=empty().map(()=>{const r=rnd(10);if(r<3)return null;const c=card();return r<4?{dead:true,...c,lived:rnd(9),stood:rnd(2)}:{...c,age:rnd(c.genome.lifespan),worn:0}}),d=dry().map(()=>rnd(4)),free=board.findIndex(c=>!c),mine=card();
  for(const [result,first] of [[plant(board,d,free,mine,n+1),put(board,free,mine)],[year(board,d,n+1),board]]){
    let before=first,ground=d;
    clocked(result.steps);
    for(const step of result.steps){
      const beats=story(step,before),told=new Map();
      for(const f of step.fires)for(const p of f.parts)if(p.name==='dirt')assert.ok(p.add>=Math.min(ground[f.i],step.soil[f.i])/4-1e-9,'dirt piece');else assert.ok(p.from!==f.i&&alive(before,p.from));
      // Every tree that acts is told once, with the place its news came from. Only its own clock has none. In a chain that news happened in the step.
      for(let w=0;w<=Math.max(-1,...step.fires.map(f=>f.wave));w++){
        const mine=step.fires.filter(f=>f.wave===w),moments=heardIn(step.fires,w),heard=moments.flatMap(m=>m.to.filter(l=>!l.echo).map(l=>l.i));
        assert.deepEqual([...heard].sort((a,b)=>a-b),[...new Set(mine.filter(f=>f.on!=='timer').map(f=>f.i))].sort((a,b)=>a-b),'heard once');
        for(const m of moments){
          calls[m.key]=(calls[m.key]??0)+1;assert.ok(m.from.length&&m.from.every(i=>i>=0&&i<36),m.key);if(!w)continue;
          if(m.key==='woken')assert.ok(step.fires.some(f=>f.wave===w-1&&f.i===m.from[0]),'the caller acted one wave before');
          else assert.ok({death:step.deaths,cleared:step.cleared}[m.key]?.some(x=>x.i===m.from[0])??step.births.some(b=>b.by.every(i=>m.from.includes(i))),m.key+' has its cause');
        }
      }
      const {waves,roots}=flow(step,before),handed=new Map();
      for(const c of waves.flat()){
        near(c.from.reduce((a,p)=>a+p.n,0)+c.absorbed,c.sum,'counted pieces');near(c.parts.at(-1)?.now??c.sum,c.value,'the last part gives the value');near(handed.get(c.i)??0,c.absorbed,'handed over before it is used');
        assert.ok(c.from.every(p=>p.n>0&&before[p.i]));assert.equal(new Set(c.from.map(p=>p.i)).size,c.from.length,'one piece for each counted tree');
        if(c.to.length>1)shared++;for(const to of c.to)handed.set(to,(handed.get(to)??0)+c.value/c.to.length);pieces+=c.from.length;
      }
      near(roots.reduce((a,c)=>a+c.value,0),step.gained,'the roots pay everything');
      let shown=0;
      for(const b of beats){
        if(b.type==='pay'){assert.equal(b.cells.reduce((a,c)=>a+c.n,0),b.add);shown+=b.add;assert.equal(b.sum,shown,'shown numbers add up')}
        if(b.type==='times'){assert.equal(b.sum,shown);assert.equal(b.parts.length>0,true)}
        if(b.type==='times'||b.type==='close'||b.type==='total')shown=0;
        if(b.type==='death'){assert.ok(['kill','toll','age'].includes(b.how));for(const i of b.cells){assert.ok(!told.has(i),'told once');told.set(i,b);if(b.how!=='age')assert.ok(b.by.length===1&&alive(before,b.by[0])&&b.by[0]!==i)}}
      }
      const total=beats.filter(b=>b.type==='total');assert.equal(total.length,step.gained>0?1:0);if(total.length){assert.equal(total[0].add,Math.round(step.gained));paid++}
      if(beats.filter(b=>b.type==='times').length>1)deep++;
      for(let i=0;i<36;i++)assert.equal(told.has(i),alive(before,i)&&!alive(step.board,i),'every lost tree has a cause');
      deaths+=told.size;before=step.board;ground=step.soil;
    }
  }
}
assert.ok(paid>300&&deaths>1000&&deep>20&&shared>20&&crowded>50,[paid,deaths,deep,shared,crowded].join());
console.log(`Tally: hand-worked cases, ${paid} scores, ${deaths} deaths, ${deep} long chains and ${pieces} counted pieces OK`);
assert.deepEqual(Object.keys(calls).sort(),['birth','cleared','death','planted','woken'],JSON.stringify(calls));console.log('ok: moments heard',JSON.stringify(calls));
