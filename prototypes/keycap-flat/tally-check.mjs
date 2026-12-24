// Checks that the told score and deaths match the simulator: hand-worked cases, then random boards. About a second.
import assert from 'node:assert/strict';
import {start,soil} from './scoring-check.mjs';
import {plant,year,LIFE} from './src/scoring.js';
import {story,flow} from './src/tally.js';

const near=(a,b,note)=>assert.ok(Math.abs(a-b)<1e-6,(note||'')+' '+a+' is not '+b),empty=()=>Array(36).fill(null),dry=()=>Array(36).fill(0);
const alive=(b,i)=>!!b[i]&&!b[i].dead,touch=(a,b)=>a!==b&&Math.max(Math.abs(a%6-b%6),Math.abs(Math.floor(a/6)-Math.floor(b/6)))<=1;
const put=(b,i,s)=>{const n=[...b];n[i]={s,m:s,age:0};return n};
{
  // Birch beside Aspen: the example shown to the owner.
  const board=put(start,32,1),beats=story(plant(start,soil,32,1,1).steps[0],board),pay=beats.filter(b=>b.type==='pay'),[times]=beats.filter(b=>b.type==='times');
  assert.deepEqual(pay.map(b=>[b.s,b.cells.length,b.add,b.sum]),[[0,4,180,180],[7,3,225,405],[6,3,78,483],[10,2,58,541]],'in board order');
  assert.equal(times.i,31);assert.equal(times.own,2.5);
  assert.deepEqual(times.parts,[{name:'dirt',add:.5,from:31},{name:'boost',add:.5,from:24},{name:'boost',add:.5,from:32}]);
  const step=plant(start,soil,32,1,1).steps[0],{waves,roots}=flow(step,board),oak=waves[0].find(c=>c.i===7);
  assert.equal(waves.length,2);assert.equal(waves[0].length,12);assert.equal(oak.from.length,6);assert.equal(oak.each,10);
  assert.deepEqual(roots.map(c=>[c.i,c.sum,...c.parts.map(p=>p.now)]),[[31,541.25,811.875,1082.5,1353.125]]);
  assert.equal(beats.filter(b=>b.type==='total').length,1);assert.equal(beats.find(b=>b.type==='total').add,1353);
}
{
  // Fig kills Oak for 30, the blight then takes Fig. An old Yew far away dies of age.
  const b=empty();b[14]={s:6,m:6,age:1};b[15]={s:0,m:0,age:3};b[35]={s:7,m:7,age:LIFE-1};
  const beats=story(year(b,dry(),1).steps[0],b).filter(x=>x.type==='death');
  assert.deepEqual(beats.map(({how,cells,by,add})=>({how,cells,by,add})),[{how:'kill',cells:[15],by:[14],add:30},{how:'blight',cells:[14],by:[15],add:0},{how:'age',cells:[35],by:[],add:0}]);
}
let seed=23,paid=0,deaths=0,deep=0,pieces=0;const rnd=n=>(seed=seed*16807%2147483647)%n;
for(let n=0;n<400;n++){
  const board=empty().map(()=>{const r=rnd(10);return r<3?null:r<4?{dead:true}:{s:rnd(11),m:rnd(11),age:rnd(LIFE)}}),d=dry().map(()=>rnd(4)),free=board.findIndex(c=>!c),s=rnd(11);
  for(const [result,first] of [[plant(board,d,free,s,n+1),put(board,free,s)],[year(board,d,n+1),board]]){
    let before=first,ground=d;
    for(const step of result.steps){
      const beats=story(step,before),told=new Map();
      for(const f of step.fires){
        near(1+f.parts.reduce((a,p)=>a+p.add,0),f.own,'multiplier pieces');
        for(const p of f.parts)if(p.name==='dirt'){assert.ok(p.add>=ground[f.i]/4-1e-9&&p.add<=step.soil[f.i]/4+1e-9,'dirt piece');}else assert.equal(before[p.from].s,1);
      }
      const {waves,roots}=flow(step,before),handed=new Map();
      for(const c of waves.flat()){
        near(c.from.length*c.each+c.absorbed,c.sum,'counted pieces');near(c.parts.at(-1)?.now??c.sum,c.value,'the last part gives the value');near(handed.get(c.i)??0,c.absorbed,'handed over before it is used');
        assert.ok(c.from.every(i=>i!==c.i&&before[i]));if(c.s!==6&&c.from.length)assert.equal(new Set(c.from).size,c.from.length);
        // Fig: one piece for each year of the tree it kills, all from that tree.
        if(c.s===6&&c.from.length){assert.equal(new Set(c.from).size,1);assert.equal(c.from.length,before[c.from[0]].age);const kills=step.deaths.filter(d=>d.by.includes(c.i)&&d.how==='kill');assert.ok(!kills.length||kills[0].i===c.from[0])}
        for(const to of c.to)handed.set(to,(handed.get(to)??0)+c.value/c.to.length);pieces+=c.from.length;
      }
      near(roots.reduce((a,c)=>a+c.value,0),step.gained,'the roots pay everything');
      let sum=0,shown=0;
      for(const b of beats){
        if(b.type==='pay'){assert.equal(b.cells.reduce((a,c)=>a+c.n,0),b.add);shown+=b.add;assert.equal(b.sum,shown,'shown numbers add up');sum++}
        if(b.type==='times'){assert.equal(b.sum,shown);assert.equal(b.parts.length>0,true)}
        if(b.type==='times'||b.type==='close'||b.type==='total')shown=0;
        if(b.type==='death')for(const i of b.cells){assert.ok(!told.has(i),'told once');told.set(i,b);if(b.how!=='age')assert.ok(b.by.length&&b.by.every(k=>touch(k,i)))}
      }
      const total=beats.filter(b=>b.type==='total');assert.equal(total.length,step.gained>0?1:0);if(total.length){assert.equal(total[0].add,Math.round(step.gained));paid++}
      if(beats.filter(b=>b.type==='times').length>1)deep++;
      for(let i=0;i<36;i++)assert.equal(told.has(i),alive(before,i)&&!alive(step.board,i),'every lost tree has a cause');
      deaths+=told.size;before=step.board;ground=step.soil;
    }
  }
}
assert.ok(paid>300&&deaths>1000&&deep>20,[paid,deaths,deep].join());
console.log(`Tally: hand-worked cases, ${paid} scores, ${deaths} deaths, ${deep} long chains and ${pieces} counted pieces OK`);
