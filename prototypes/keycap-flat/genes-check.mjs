// Checks real hybrids: who gave which part, and their scores, deaths and children against the simulator. About a second.
import assert from 'node:assert/strict';
import {breed} from '../forestbloom-sim/src/breed.js';
import {makeRng} from '../forestbloom-sim/src/rng.js';
import {makeState,placeTree} from '../forestbloom-sim/src/board.js';
import {endSeason,placeStep} from '../forestbloom-sim/src/economy.js';
import {start,soil} from './scoring-check.mjs';
import {rules,tags,ruleOf,tagsOf,reachOf} from './src/true-rules.js';
import {plant,year,genomeOf,CFG,LIFE} from './src/scoring.js';
import {childOf,origins,mixed,sentence,PARTS} from './src/genes.js';
import {story,flow} from './src/tally.js';
import {placesOf} from './src/pixel-trees.js';

const J=JSON.stringify,near=(a,b,note)=>assert.ok(Math.abs(a-b)<1e-6,(note||'')+' '+a+' is not '+b);
const empty=()=>Array(36).fill(null),dry=()=>Array(36).fill(0),pure=s=>({s,m:s}),rng=makeRng(77);
// A child of two cards, made by the simulator.
export const child=(a,b,r=rng,cfg=CFG)=>childOf(breed(genomeOf(a),genomeOf(b),r,cfg),a,b);
const partOf={does:r=>r.do,when:r=>r.when,where:r=>r.reach,whom:r=>[r.filter??null,r.pick??null]};
let fresh=0,mixes=0,back=0;const deep=[];
for(let n=0;n<2000;n++){
  // Every third parent is itself a hybrid.
  const pick=()=>deep.length&&rng.int(3)===0?rng.pick(deep):pure(rng.int(11)),a=pick(),b=pick(),raw=breed(genomeOf(a),genomeOf(b),rng,CFG),c=childOf(raw,a,b),from=origins(c);
  assert.equal(J(ruleOf(c)),J(raw.rules[0]),'the card holds the real rule');assert.deepEqual([...tagsOf(c)],raw.tags);
  assert.deepEqual([...tags[c.m]].sort(),[...raw.tags].sort(),'color always shows the family');
  // Hybrids can breed back to a plain kind. Then it is that kind, whoever carried the parts.
  if(!c.g){assert.equal(J(ruleOf(c)),J(rules[c.s]));back+=a.g||b.g?1:0}else for(const p of PARTS){
    const givers=[a,b].filter(x=>J(partOf[p](ruleOf(x)))===J(partOf[p](raw.rules[0])));
    if(c.g?.fresh===p){assert.equal(givers.length,0,p+' is new');continue}
    if(!givers.length){assert.ok([a,b].some(x=>x.g?.fresh===p),p+' has a giver');continue}
    assert.ok(givers.some(x=>origins(x)[p]===from[p]),p+' credited to a parent that has it');
  }
  if(c.g?.fresh)fresh++;if(mixed(c)){mixes++;if(deep.length<200)deep.push(c)}
  assert.match(sentence(c),/^[a-z].{8,}$/);assert.ok(!/undefined|NaN|\[object/.test(sentence(c)),sentence(c));
}
assert.ok(fresh>40&&fresh<250&&mixes>1200,[fresh,mixes].join());
// A child that took everything from one parent is that kind.
assert.deepEqual(childOf({tags:['broadleaf'],rules:[structuredClone(rules[0])]},pure(0),pure(6)),pure(0));
for(let s=0;s<11;s++){assert.equal(mixed(pure(s)),false);assert.deepEqual(origins(pure(s)),{does:s,when:s,where:s,whom:s,tags:s})}
{
  // On the board each part of a mixed rule has its own place, with a tree of the kind that gave it.
  let seen=0;for(let a=0;a<11;a++)for(let b=0;b<11;b++){
    if(a===b)continue;const c=child(pure(a),pure(b));if(!mixed(c))continue;seen++;const list=placesOf(c);
    assert.deepEqual(list.map(p=>p.part).sort(),[...PARTS].sort());for(const p of list)assert.equal(p.s,origins(c)[p.part]);
    assert.equal(new Set(list.map(p=>p.x+','+p.y)).size,4);const front=list.reduce((m,p)=>p.y>m.y?p:m);assert.ok(front.part==='does'&&list.every(p=>p===front||p.k<front.k),'does stands in front and is the biggest');
  }
  assert.ok(seen>60);
}
{
  // Fig's action, whom and reach on Oak's body of time: kills every broadleaf neighbor picked, worth its age.
  const raw={tags:['conifer'],rules:[{when:{every:1,mature:4},reach:{range:1},filter:{tags:['broadleaf']},do:structuredClone(rules[6].do)}]},c=childOf(raw,pure(6),pure(7));
  assert.deepEqual(origins(c),{does:6,when:7,where:6,whom:6,tags:7});assert.equal(c.g.fresh,'whom'); // Fig picks one, this one has no pick and Yew has no filter
  // No pick: both Oaks die, 10 for each year of each. The killer is a conifer, so the blight spares it.
  const b=empty();b[14]={...c,age:5};b[15]={...pure(0),age:3,wait:2};b[13]={...pure(0),age:2,wait:2};
  const r=year(b,dry(),1),[one]=r.steps;near(r.gained,50);
  assert.deepEqual(one.deaths.map(d=>[d.i,d.how,d.by,d.add]),[[13,'kill',[14],20],[15,'kill',[14],30]]);
  assert.deepEqual(one.fires[0].from.reduce((m,i)=>({...m,[i]:(m[i]||0)+1}),{}),{13:2,15:3});assert.equal(one.fires[0].each,10);
  assert.equal(r.steps.at(-1).board[14].g,c.g,'a hybrid stays a hybrid');
}
{
  // A boost with a filter and roots: only its own family, one cell around, as in the simulator.
  const c={s:1,m:1,g:{rule:{when:{always:true},reach:{roots:true},filter:{tags:['conifer']},do:[{verb:'boost',amount:.5}]},tags:['broadleaf'],when:1,where:2,whom:7,fresh:null}};
  const b=empty();b[14]={...c,age:2};b[15]={...pure(7),age:4};b[8]={...pure(0),age:3};b[16]={...pure(7),age:4};
  assert.deepEqual(reachOf(b,14).hit,[15]);const fires=year(b,dry(),1).steps[0].fires;
  assert.deepEqual(fires.find(f=>f.i===15).parts,[{name:'boost',add:.5,from:14}]);assert.deepEqual(fires.find(f=>f.i===16).parts,[]);
}
{
  // The page's first board: same points as before, and the children the simulator makes.
  const y=year(start,soil,1,{breed:true}),born=y.steps.flatMap(s=>s.births);near(Math.round(y.gained),298);assert.equal(born.length,3);
  const own=year(start,soil,1).steps.flatMap(s=>s.births);assert.ok(own.length===2&&own.every(b=>b.forced&&ruleOf(start[b.by[0]]).do[0].op==='create child'),'without the option only Linden breeds');
  const last=y.steps.at(-1).board;for(const {by} of born)for(const i of by)assert.ok(last[i]&&!last[i].dead&&last[i].rest>0,'parents rest');
  let board=last,ground=y.steps.at(-1).soil;const tired=new Set(born.flatMap(b=>b.by));
  for(let k=2;k<4;k++){const z=year(board,ground,k,{breed:true});for(const b of z.steps.flatMap(s=>s.births))if(!b.forced)assert.ok(!b.by.some(i=>tired.has(i)),'resting trees do not breed');board=z.steps.at(-1).board;ground=z.steps.at(-1).soil}
}
{
  // Linden breeds on its own rule, before the deaths of that year.
  const b=empty();b[14]={...pure(3),age:1};b[15]={...pure(0),age:LIFE-1};
  const [s]=year(b,dry(),1).steps;assert.deepEqual(s.births.map(x=>[x.by,x.forced]),[[[14,15],true]]);assert.equal(s.board[15].dead,true);
}
// Boards full of hybrids against the simulator itself. Breeding by rule is left out: it costs life there, not here.
let scored=0,births=0,pieces=0,kills=0;
for(let n=0;n<60;n++){
  const r=makeRng(500+n),card=()=>{for(;;){const c=r.int(3)?child(pure(r.int(11)),pure(r.int(11)),r):pure(r.int(11));if(!ruleOf(c).do.some(d=>d.op==='create child'))return c}};
  const board=empty().map(()=>{const k=r.int(10);return k<3?null:k<4?{dead:true}:{...card(),age:r.int(LIFE)}}),d=dry().map(()=>r.int(4)),free=board.findIndex(c=>!c),mine=card();
  const real=()=>{const st=makeState(n+1,CFG);board.forEach((c,i)=>{const cell=st.cells.get(i%6+','+Math.floor(i/6));cell.soil=d[i];if(c?.dead)cell.snag={tags:['deadwood'],blight:false,age:1};
    else if(c){const e=ruleOf(c).when.every;placeTree(st,genomeOf(c),i%6,Math.floor(i/6),{age:c.age,countdown:[e?e-c.age%e:0]})}});return st};
  const same=(step,st)=>[...st.cells.values()].forEach((cell,i)=>{const c=step.board[i];near(step.soil[i],cell.soil);assert.equal(!!c?.dead,!!cell.snag);assert.equal(!!c?.blight,!!cell.snag?.blight);assert.equal(c&&!c.dead?c.age:null,cell.tree?.age??null);assert.equal(c?.rest??0,cell.tree?.cooldown??0)});
  const a=real(),gained=placeStep(a,genomeOf(mine),free%6,Math.floor(free/6)),p=plant(board,d,free,mine,n+1);near(p.gained,gained,'planting '+n);same(p.steps.at(-1),a);
  const b=real(),{gainAuto}=endSeason(b),y=year(board,d,n+1,{breed:true});near(y.gained,gainAuto,'year '+n);same(y.steps.at(-1),b);
  const cards=y.steps.flatMap(s=>s.births).map(x=>x.card);assert.deepEqual(cards.map(c=>J([ruleOf(c),[...tagsOf(c)]])),b.store.map(x=>J([x.genome.rules[0],x.genome.tags])),'the same children');births+=cards.length;
  for(const [result,first] of [[p,board.map((c,i)=>i===free?{...mine,age:0}:c)],[y,board]]){
    let before=first;for(const step of result.steps){
      for(const c of flow(step,before).waves.flat()){near(c.from.length*c.each+c.absorbed,c.sum,'counted pieces');near(c.parts.at(-1)?.now??c.sum,c.value,'parts');pieces+=c.from.length}
      for(const f of step.fires)near(1+f.parts.reduce((m,x)=>m+x.add,0),f.own,'multiplier');
      near(flow(step,before).roots.reduce((m,c)=>m+c.value,0),step.gained,'roots pay everything');
      const told=new Set(story(step,before).filter(x=>x.type==='death').flatMap(x=>x.cells));before.forEach((c,i)=>assert.equal(told.has(i),!!c&&!c.dead&&!(step.board[i]&&!step.board[i].dead),'every lost tree has a cause'));
      kills+=step.deaths.filter(x=>x.how==='kill').length;before=step.board;
    }
  }
  if(gained||gainAuto)scored++;
}
assert.ok(scored>40&&births>60&&pieces>500&&kills>10,[scored,births,pieces,kills].join());
console.log(`Hybrids: 2,000 children credited, ${fresh} with a new part, ${births} births, ${kills} kills and ${pieces} counted pieces against the simulator OK`);
