// Checks the hand, the store and what a planting costs in cards, and the small scene every card plays. Under a second.
import assert from 'node:assert/strict';
import {open,cost,find,payable,spend,pay,sleeps,add,turn} from './src/hand.js';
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
  // The example of the owner: three cards, nothing stored. The first tree is free, the second absorbs the third card.
  const d=open(1,{bare:true}),was=J(d),[a,b,c]=d.hand.map(x=>x.id);assert.equal(cost(d),0);assert.deepEqual(payable(d,a).map(x=>x.id),[b,c]);assert.deepEqual(payable(d).map(x=>x.id),[a,b,c]);
  const one=spend(d,a,[]);assert.deepEqual(one.hand.map(x=>x?.id),[undefined,b,c]);assert.equal(cost(one),1);
  const two=spend(one,b,[c]);assert.deepEqual(two.hand,[null,null,null]);assert.equal(cost(two),2);assert.equal(J(d),was,'the old deck is unchanged');
}
{ // Only what was chosen goes, dealt and stored cards alike. A wrong choice changes nothing.
  const d=turn(first,seeds(4),2),was=J(d),[a,b,c]=d.hand.map(x=>x.id),all=ids(d);assert.equal(all.length,6);assert.equal(d.year,2);
  const two={...d,plays:2};assert.equal(cost(two),2);
  const both=spend(two,a,[all[3],c]);assert.deepEqual(both.hand.map(x=>x?.id),[undefined,b,undefined]);assert.deepEqual(ids(both),all.filter(x=>x!==all[3]));assert.equal(both.plays,3);
  const own=spend(two,all[1],[all[0],a]);assert.deepEqual(ids(own),all.slice(2),'a stored card can be planted');assert.deepEqual(own.hand.map(x=>x?.id),[undefined,b,c]);
  for(const [note,id,paid] of [['too few',a,[b]],['none',a,[]],['left out',a,undefined],['too many',a,[b,c,all[0]]],['one card twice',a,[b,b]],['the tree itself',a,[a,b]],['an unknown card',a,[b,999]],['an unknown tree',999,[b,c]]])assert.equal(spend(two,id,paid),two,note);
  assert.equal(spend({...d,plays:0},a,[b]).plays,0,'a free tree takes no card');assert.equal(J(d),was);
  // The shop takes cards the same way.
  assert.deepEqual(ids(pay(d,[all[2],all[4]],2)),all.filter(x=>x!==all[2]&&x!==all[4]));assert.equal(pay(d,[all[2]],2),d);assert.equal(pay(d,[all[2],all[2]],2),d);assert.equal(pay(d,[all[2],all[3]],1),d);
  // Free, 1, 2, 3 cards. With the bought rule 0, 0, 1, 2.
  assert.deepEqual([0,1,2,3].map(plays=>cost({...d,plays})),[0,1,2,3]);assert.deepEqual([0,1,2,3].map(plays=>cost({...d,plays,free2:true})),[0,0,1,2]);
  // A new year: new hand, free again.
  const next=turn(both,seeds(2),3);assert.equal(cost(next),0);assert.equal(next.hand.filter(Boolean).length,3);assert.equal(next.store.length,7);
  assert.deepEqual(next.store.slice(5).map(c=>c.s),[0,1]);assert.equal(new Set([...next.hand,...next.store].map(c=>c.id)).size,10);
  // A card born this year can neither be planted nor pay until the next one.
  const late={...add(next,seeds(1)),plays:1},young=ids(late).at(-1),[x]=late.hand;assert.equal(find(late,young).born,late.year);assert.ok(sleeps(late,young));assert.equal(spend({...late,plays:0},young,[]).plays,0);
  assert.equal(spend(late,x.id,[young]),late);assert.ok(!payable(late,x.id).some(c=>c.id===young));assert.equal(find(late,'nothing'),null);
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
console.log('Hand: cost, chosen cards, refused ones, new years and '+scenes+' card scenes OK');
