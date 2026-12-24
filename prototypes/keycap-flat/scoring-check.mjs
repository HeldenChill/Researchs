// Checks the scoring bridge of the grove demo against hand-worked numbers and the simulator itself.
import assert from 'node:assert/strict';
import {plant,year,CFG,LIFE} from './src/scoring.js';
import {rules,tags,reachOf} from './src/true-rules.js';
import {makeState,placeTree} from '../forestbloom-sim/src/board.js';
import {placeStep,endSeason} from '../forestbloom-sim/src/economy.js';
import {REACTION_PRESETS} from '../forestbloom-sim/src/presets.js';

const near=(a,b,note)=>assert.ok(Math.abs(a-b)<1e-6,(note||'')+' '+a+' is not '+b);
const empty=()=>Array(36).fill(null),dry=()=>Array(36).fill(0);
// The demo's first board.
const kinds='aa.ehhaad.hh.dd..ibb.g..bfjgg..c.kk.',ages='34.345203x35.34..166.3..73241..4.33.';
export const start=[...kinds].map((c,i)=>ages[i]==='x'?{dead:true}:c==='.'?null:{s:c.charCodeAt(0)-97,m:c.charCodeAt(0)-97,age:+ages[i]});start[25].m=2;start[26].m=6;
export const soil=[0,1,1,2,2,2,0,0,1,1,2,2,0,1,1,1,1,2,1,1,2,1,0,1,1,2,2,1,0,0,2,2,1,1,0,0];
{
  const was=JSON.stringify([start,soil]),r=plant(start,soil,32,1,1),{fires}=r.steps[0];
  near(r.gained,1353.125,'Birch beside Aspen');assert.equal(Math.max(...fires.map(f=>f.wave)),1);
  assert.equal(fires[0].i,31);near(fires[0].own,2.5);near(fires[0].value,1353.125);assert.ok(fires.slice(1).every(f=>f.by.length===1&&f.by[0]===0));
  assert.equal(JSON.stringify([start,soil]),was,'inputs stay as they were');
  assert.equal(plant(start,soil,2,0,1).gained,0,'nothing hears a planting away from Aspen');
}
{
  // Aspen on dry dirt, Oak on good dirt. Birch planted beside both: Oak 2 x 10 x (1 + .25 + .5) = 35, Aspen x 1.5.
  const b=empty(),d=dry();b[14]={s:2,m:2,age:1};b[15]={s:0,m:0,age:3};d[15]=1;
  const r=plant(b,d,20,1,1);near(r.steps[0].fires[1].value,35);near(r.gained,52.5);
}
{
  // Alder, age 1, works on its second year: soil + 1 under both neighbors, not under itself or free cells.
  const b=empty();b[14]={s:8,m:8,age:1};b[15]={s:0,m:0,age:1};b[8]={s:7,m:7,age:0};
  const {board,soil:d}=year(b,dry(),1).steps.at(-1);
  assert.deepEqual([d[14],d[15],d[8],d[9]],[0,1,1,0]);assert.equal(board[14].age,2);
}
{
  // Oak counts one broadleaf: 10. Fig then kills it: 10 for each of its 3 years. The blight reaches Fig, also broadleaf, in the same year.
  // Both stumps are gone one year later.
  const b=empty();b[14]={s:6,m:6,age:1};b[15]={s:0,m:0,age:3};b[16]={s:7,m:7,age:0};
  const one=year(b,dry(),1),after=one.steps.at(-1);near(one.gained,10+30);
  assert.deepEqual([14,15].map(i=>[after.board[i].dead,after.board[i].blight,after.board[i].tags.includes('broadleaf')]),[[true,true,true],[true,true,true]]);
  assert.equal(after.board[16].age,1,'conifer is safe');
  assert.deepEqual([14,15].map(i=>year(after.board,after.soil,2).steps.at(-1).board[i]),[null,null]);
}
{
  // Against the simulator's own planting and season end. Linden is left out: breeding costs life there, not here.
  let seed=11;const rnd=n=>(seed=seed*16807%2147483647)%n;let scored=0;
  for(let n=0;n<40;n++){
    const pick=()=>{let s=rnd(11);while(s===3)s=rnd(11);return s};
    const board=empty().map(()=>{const r=rnd(10);return r<3?null:r<4?{dead:true}:{s:pick(),m:pick(),age:rnd(LIFE)}}),d=dry().map(()=>rnd(4));
    const real=()=>{
      const st=makeState(n+1,CFG);
      board.forEach((c,i)=>{const cell=st.cells.get(i%6+','+Math.floor(i/6));cell.soil=d[i];if(c?.dead)cell.snag={tags:['deadwood'],blight:false,age:1};
        else if(c){const e=rules[c.s].when.every;placeTree(st,genome(c.s,c.m),i%6,Math.floor(i/6),{age:c.age,countdown:[e?e-c.age%e:0]})}});
      return st;
    };
    const same=(step,st)=>[...st.cells.values()].forEach((cell,i)=>{
      const c=step.board[i];near(step.soil[i],cell.soil);assert.equal(!!c?.dead,!!cell.snag);assert.equal(!!c?.blight,!!cell.snag?.blight);assert.equal(c&&!c.dead?c.age:null,cell.tree?cell.tree.age:null);
    });
    const a=real(),free=board.findIndex(c=>c===null),s=pick(),gained=placeStep(a,genome(s,s),free%6,Math.floor(free/6)),p=plant(board,d,free,s,n+1);
    near(p.gained,gained,'planting '+n);same(p.steps.at(-1),a);
    const b=real(),{gainAuto}=endSeason(b),y=year(board,d,n+1);near(y.gained,gainAuto,'year '+n);same(y.steps.at(-1),b);
    if(gained||gainAuto)scored++;
  }
  assert.ok(scored>30);
}
function genome(s,m){return {...structuredClone(REACTION_PRESETS[s]),tags:tags[m],rules:[structuredClone(rules[s])],lifespan:LIFE,breedAge:99}}
{
  // Birch also helps a tree that only wakes others: its multiplier works on what comes back.
  const b=empty();b[14]={s:1,m:1,age:2};b[15]={s:2,m:2,age:2};b[20]={s:5,m:5,age:2};
  assert.deepEqual(reachOf(b,14).hit,[15]);
}
console.log('Scoring: hand-worked numbers, soil, blight and 80 runs against the simulator OK');
