// Checks the hand, the seed store and the cost of planting, and the small scene every card plays. Under a second.
import assert from 'node:assert/strict';
import {open,cost,find,payers,missing,spend,keep,add,turn} from './src/hand.js';
import {KINDS,START,pure,childrenOf,reachOf,ruleOf,year} from './src/forest.js';
import {scene} from './src/scene.js';
import {signsOf,groupOf} from './src/words.js';

const J=JSON.stringify,seeds=n=>Array.from({length:n},(_,k)=>pure(k%14)),ids=d=>d.store.map(c=>c.id),kind=name=>KINDS.findIndex(k=>k.name.endsWith(name));
const first=open(1);
assert.equal(first.year,1);assert.equal(first.hand.length,3);assert.ok(first.hand.every(c=>c.gift===null&&c.genome===KINDS[c.s]));
assert.deepEqual(first.store.map(c=>[c.s,c.gift,signsOf(c).join(),c.by.map(p=>p.s)]),[[kind('Rowan'),kind('Linden'),'clear,child',[kind('Rowan'),kind('Linden')]],[kind('Oak'),kind('Aspen'),'points,hurry',[kind('Oak'),kind('Aspen')]]],'two children with a joined ability to start with. Waking by a timer always has its price');
assert.equal(J(open(1)),J(first),'same seed, same game');assert.equal(new Set([...first.hand,...first.store].map(c=>c.id)).size,5);
{ // A new game starts without seeds. All kinds are dealt.
  const bare=open(1,{bare:true});assert.deepEqual(bare.store,[]);assert.deepEqual(bare.hand.map(c=>c.s),first.hand.map(c=>c.s));assert.equal(bare.year,1);
  assert.equal(new Set(Array.from({length:60},(_,n)=>open(n+1).hand.map(c=>c.s)).flat()).size,14);
}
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
let none=0,scenes=0;
{
  // Every card has something to show: its rule changes a cell of its own little scene.
  const list=KINDS.map((_,s)=>pure(s));for(let a=0;a<14;a++)for(let b=a+1;b<14;b++)list.push(...childrenOf(pure(a),pure(b)));
  for(const c of list){
    const {board,at,hit,acts}=scene(c),r=ruleOf(c);scenes++;assert.equal(board[at].genome,c.genome);assert.ok(hit.every(i=>i%6<5&&i<30&&board[i]));
    if(!hit.length){none++;console.log('nothing to show',c.genome.name)}
    if(r.pick==='per group')assert.equal(new Set(hit.map(i=>groupOf(board[i]))).size,4,'one of each group');else if(r.pick===1&&!r.when.always)assert.equal(hit.length,1);
    // Both abilities do something in it.
    assert.equal(new Set([...acts.values()].flat()).size,signsOf(c).length,c.genome.name+' shows '+signsOf(c));
    const tag=r.filter?.tags;if(tag&&!tag.includes('deadwood'))assert.ok(board.some((x,i)=>x&&i!==at&&!hit.includes(i)),'one it leaves alone');
  }
  assert.equal(none,0);
}
{
  // Waking a dead tree does nothing in the simulator, so no cell is marked. Clearing one does.
  const b=Array(36).fill(null),mix=d=>({...pure(4),age:3,genome:{...KINDS[4],rules:[{...KINDS[4].rules[0],do:[d]}]}});b[15]={dead:true,...pure(0),lived:4,stood:1};
  b[14]=mix({verb:'activate'});assert.deepEqual(reachOf(b,14).hit,[]);b[14]=mix({verb:'change',op:'remove'});assert.deepEqual(reachOf(b,14).hit,[15]);
}
{ // A bred card keeps its real parents, also when it looks like one of them only.
  let odd=0,deck=open(1);
  for(let seed=1;seed<=20;seed++)for(const b of year(START.board,START.soil,seed).steps.flatMap(s=>s.births)){
    assert.deepEqual(b.from.map(x=>x.s),b.by.map(k=>START.board[k].s));deck=add(deck,[{...b.card,by:b.from}]);assert.deepEqual(deck.store.at(-1).by,b.from);if(b.card.gift===null&&b.from[0].s!==b.from[1].s)odd++}
  assert.ok(odd>0,'some plain children have two different parents');
}
console.log('Hand: cost, payers, pins, sleeping seeds, new years and '+scenes+' card scenes OK');
