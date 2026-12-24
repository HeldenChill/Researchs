// Checks the hand, the seed store and the cost of planting, and the small scene every card plays. Under a second.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {open,cost,find,payers,missing,spend,keep,add,turn} from './src/hand.js';
import {mixed} from './src/genes.js';
import {ruleOf,rules,reachOf} from './src/true-rules.js';
import {scene} from './src/scene.js';
import {child} from './genes-check.mjs';
import {makeRng} from '../forestbloom-sim/src/rng.js';

const J=JSON.stringify,pure=s=>({s,m:s}),seeds=n=>Array.from({length:n},(_,k)=>pure(k%11)),ids=d=>d.store.map(c=>c.id);
const first=open(1);
assert.equal(first.year,1);assert.equal(first.hand.length,3);assert.ok(first.hand.every(c=>c.s===c.m&&c.s>=0&&c.s<11));assert.ok(first.store.length===2&&first.store.every(mixed),'two real hybrids to start with');
assert.equal(J(open(1)),J(first),'same seed, same game');assert.equal(new Set([...first.hand,...first.store].map(c=>c.id)).size,5);
{
  // Free, then 1, then 2. The oldest seeds pay. A played card leaves a hole.
  let d=turn(first,seeds(4),2);const was=J(d),[a,b,c]=d.hand.map(x=>x.id),all=ids(d);assert.equal(all.length,6);assert.equal(d.year,2);
  assert.equal(cost(d),0);assert.deepEqual(payers(d,a),[]);
  const one=spend(d,a);assert.equal(one.hand[0],null);assert.deepEqual(ids(one),all);assert.equal(cost(one),1);assert.deepEqual(payers(one,b),[all[0]]);
  const two=spend(one,b);assert.deepEqual(ids(two),all.slice(1));assert.equal(cost(two),2);assert.deepEqual(payers(two,c),all.slice(1,3));
  // A pinned seed does not pay, and neither does the seed that is planted.
  const pinned=keep(two,all[1]);assert.deepEqual(payers(pinned,c),all.slice(2,4));assert.deepEqual(payers(pinned,all[2]),all.slice(3,5));assert.deepEqual(keep(pinned,all[1]).kept,[]);
  const seed=spend(pinned,all[2]);assert.deepEqual(ids(seed),[all[1],all[5]]);assert.equal(cost(seed),3);assert.deepEqual(seed.hand,pinned.hand);
  assert.equal(missing(seed,c),2);assert.equal(spend(seed,c),seed,'too few seeds change nothing');assert.equal(missing(keep(seed,all[1]),c),1,'a pinned seed is missing too');
  assert.equal(J(d),was,'the old deck is unchanged');
  // A new year: new hand, free again, pins stay with their seeds.
  const next=turn(seed,seeds(2),3);assert.equal(cost(next),0);assert.equal(next.hand.filter(Boolean).length,3);assert.deepEqual(ids(next).slice(0,2),[all[1],all[5]]);assert.equal(next.store.length,4);assert.deepEqual(next.kept,[all[1]]);
  assert.deepEqual(next.store.slice(2).map(c=>c.s),[0,1]);assert.equal(new Set([...next.hand,...next.store].map(c=>c.id)).size,7);
  // A seed born in the middle of a year sleeps until the next one.
  const late=add(spend(next,next.hand[0].id),seeds(1)),young=ids(late).at(-1);assert.equal(find(late,young).born,late.year);assert.equal(spend(late,young),late);
  assert.ok(!payers({...late,plays:9},late.hand[1].id).includes(young));assert.equal(find(late,'nothing'),null);
}
{
  // Every card has something to show: its rule changes a cell of its own little scene.
  const rng=makeRng(9),list=[...rules.map((_,s)=>pure(s)),...Array.from({length:200},()=>child(pure(rng.int(11)),pure(rng.int(11)),rng))];let none=0;
  for(const c of list){const {board,at,hit}=scene(c);assert.equal(ruleOf(board[at]),ruleOf(c));assert.ok(hit.every(i=>i%6<5&&i<30&&board[i]));if(!hit.length){none++;const r=ruleOf(c),[d]=r.do,tag=r.filter?.tags.join();
    // Some mixes can do nothing to any of the eleven kinds. A dead tree can only be cleared or counted, and roots join living trees only.
    // Conifers cannot be sped up: Yew is at its fastest already and Hawthorn has no timer.
    assert.ok(tag==='deadwood'&&(r.reach.roots||d.op!=='remove'&&d.verb!=='add')||tag==='conifer'&&d.verb==='modify',JSON.stringify(r))}}
  assert.ok(none>0&&none<30,none+' cards');
}
{
  // Waking a dead tree does nothing in the simulator, so no cell is marked. Clearing one does.
  const b=Array(36).fill(null),mix=d=>({s:2,m:2,age:3,g:{rule:{when:{on:'death'},reach:{range:1},filter:{tags:['deadwood']},do:[d]},tags:['broadleaf'],when:4,where:4,whom:4,fresh:null}});b[15]={dead:true};
  b[14]=mix({verb:'activate'});assert.deepEqual(reachOf(b,14).hit,[]);b[14]=mix({verb:'change',op:'remove'});assert.deepEqual(reachOf(b,14).hit,[15]);
}
{
  // Every start a rule can have in the simulator has its own sign.
  const signs=readFileSync(new URL('./src/icons.js',import.meta.url),'utf8');for(const on of new Set(rules.map(r=>r.when.on).filter(Boolean)))assert.match(signs,new RegExp("^  '?"+on+"'?:|,'?"+on+"'?:",'m'),on+' has a sign');
}
// A bred card shows its real parents, also when its own rule tells of one of them only.
{const {start,soil}=await import('./scoring-check.mjs'),{year}=await import('./src/scoring.js'),H=await import('./src/hand.js');let odd=0,deck=H.open(1);
  assert.deepEqual(deck.store.map(c=>c.by.map(x=>x.s)),[[0,7],[6,9]]);
  for(let seed=1;seed<=20;seed++)for(const b of year(start,soil,seed,{breed:true}).steps.flatMap(s=>s.births)){
    assert.deepEqual(b.from.map(x=>x.s),b.by.map(k=>start[k].s));deck=H.add(deck,[{...b.card,by:b.from}]);assert.deepEqual(deck.store.at(-1).by,b.from);if(!b.card.g&&b.from[0].s!==b.from[1].s)odd++}
  assert.ok(odd>0,'some plain children have two different parents')}
console.log('Hand: cost, payers, pins, sleeping seeds, new years and '+211+' card scenes OK');
