// Checks the rules of a run: rounds, targets, the shop where cards are the money. Under a second.
import assert from 'node:assert/strict';
import * as hand from './src/hand.js';
import {KINDS,pure} from './src/forest.js';
import {ROUNDS,TURNS,REWARD,TARGETS,PRICE,start,luck,endTurn,priceOf,buy as buyWith,leave} from './src/run.js';

const J=JSON.stringify,kind=name=>KINDS.findIndex(k=>k.name===name),ASPEN=kind('Aspen'),dry=()=>Array(36).fill(0),pool6=['Aspen','Birch','Oak','Maple','Linden','Sequoia'].map(kind);
assert.deepEqual([ROUNDS,TURNS,REWARD],[5,[6,6,4,4,4],3]);assert.equal(TARGETS.length,5);assert.ok(TARGETS.every((t,k)=>t>(TARGETS[k-1]??0)),'targets rise');

// Pays with the last cards of the store, so that a test sees that chosen ones go, not the oldest.
const last=(run,deck,what)=>run.offers?hand.payable(deck).slice(-priceOf(run,what)).map(c=>c.id):[],buy=(run,deck,what,arg,paid=last(run,deck,what))=>buyWith(run,deck,what,arg,paid);
const rich=(deck,n)=>hand.add(deck,Array.from({length:n},(_,k)=>pure(k%14)),deck.year-1),year=(deck,n)=>hand.turn(deck,[],n);
// Plays the empty years of a round. The score is judged after the last.
const round=(run,deck,score,targets)=>{const n=TURNS[run.round-1];for(let t=1;t<=n;t++){deck=year(deck,luck(run)+t);({run,deck}=endTurn(run,deck,score,targets));if(t<n){assert.equal(run.state,'play');assert.equal(run.turn,t)}}return {run,deck}};
for(let s=1;s<=200;s++){
  const {run,deck}=start(s*1000);assert.deepEqual([...deck.pool].sort((a,b)=>a-b),[...pool6].sort((a,b)=>a-b));assert.equal(deck.hand.length,3);assert.deepEqual(deck.store,[]);
  assert.ok(deck.hand.some(c=>c.s===ASPEN),'Aspen in the first hand');assert.ok(deck.hand.every(c=>pool6.includes(c.s)));assert.deepEqual([run.round,run.turn,run.state],[1,0,'play']);
}
assert.equal(J(start(7000)),J(start(7000)));
{ // The target. What is shown as equal passes.
  const {run,deck}=start(1000);
  assert.equal(round(run,deck,TARGETS[0]-1).run.state,'lost');assert.equal(round(run,deck,TARGETS[0]-.4).run.state,'shop');
  const shop=round(run,deck,TARGETS[0]);assert.equal(shop.run.state,'shop');assert.deepEqual(shop.deck.hand,[],'the next hand waits for the shop');
  assert.equal(shop.deck.store.length,REWARD);assert.ok(shop.deck.store.every(c=>!hand.sleeps(shop.deck,c.id)&&pool6.includes(c.s)));assert.equal(hand.payable(shop.deck).length,3);
}
{ // Five rounds, the luck of each its own, then a win without a shop.
  let {run,deck}=start(3000);const base=new Set();
  for(let r=1;r<=ROUNDS;r++){assert.equal(run.round,r);base.add(luck(run));({run,deck}=round(run,deck,1e9));if(r<ROUNDS){assert.equal(run.state,'shop');({run,deck}=leave(run,deck));assert.equal(run.state,'play');assert.equal(run.turn,0);assert.equal(deck.hand.length,3)}}
  assert.equal(run.state,'won');assert.equal(base.size,5);assert.equal(deck.store.length,4*REWARD);assert.equal(deck.year,25);
}
{
  const first=start(5000),open=round(first.run,first.deck,1e9),{run}=open,deck=rich(open.deck,30),was=J([run,deck]),seeds=d=>d.store.length;
  assert.equal(new Set(run.offers.trees).size,2);assert.ok(['cards','free'].includes(run.offers.rule));
  // A tree goes into the pool, once, for exactly the chosen cards.
  const a=buy(run,deck,'tree0');assert.deepEqual(a.deck.pool,[...deck.pool,run.offers.trees[0]]);assert.deepEqual(a.deck.store,deck.store.slice(0,-2));const [c0,c1,c2]=deck.store.map(c=>c.id);assert.deepEqual(buy(run,deck,'tree0',undefined,[c0,c2]).deck.store,deck.store.filter(c=>c.id!==c0&&c.id!==c2));assert.equal(buy(a.run,a.deck,'tree0'),null,'sold');assert.ok(buy(a.run,a.deck,'tree1'));
  // A choice that does not fit the price: nothing.
  const poor={...deck,store:deck.store.slice(0,2)};for(const paid of [[],[c0],[c0,c0],[c0,c2],[c0,999]])assert.equal(buy(run,poor,'tree0',undefined,paid),null,'paid with '+paid);assert.equal(buy(run,deck,'tree0',undefined,[c0,c1,c2]),null,'one too many');assert.equal(buyWith(run,deck,'tree0'),null,'nothing chosen');assert.ok(buy(run,poor,'tree0'));assert.equal(buy(run,poor,'rule'),null);
  // Rich ground: four soil, once per cell, also in a later shop.
  const field=(r,d,arg)=>buy({...r,offers:{...r.offers,plain:r.offers.plain&&'rich'}},d,'plain',{land:first.land,board:[],...arg}),land=field(run,deck,{cell:7,soil:dry()});assert.equal(land.soil[7],4);assert.equal(land.soil.reduce((x,y)=>x+y),4);assert.equal(seeds(land.deck),seeds(deck)-3);
  assert.equal(field(land.run,land.deck,{cell:8,soil:land.soil}),null,'one per offer');const more=buy(land.run,land.deck,'reroll');
  assert.equal(field(more.run,more.deck,{cell:7,soil:land.soil}),null,'once per cell');assert.equal(field(more.run,more.deck,{cell:8,soil:land.soil}).soil[8],4);
  assert.equal(field(run,deck,{cell:-1,soil:dry()}),null);
  // New offers cost 1, 2, 3. The rule stays.
  let r=run,d=deck;for(const p of [1,2,3]){assert.equal(priceOf(r,'reroll'),p);const n=seeds(d);({run:r,deck:d}=buy(r,d,'reroll'));assert.equal(n-seeds(d),p);assert.equal(r.offers.rule,run.offers.rule)}
  assert.notEqual(J(r.offers.trees),J(run.offers.trees));
  // Removing: once per shop, at least five stay.
  const gone=buy(run,deck,'remove',ASPEN);assert.ok(!gone.deck.pool.includes(ASPEN));assert.equal(gone.deck.pool.length,5);assert.equal(buy(gone.run,gone.deck,'remove',kind('Oak')),null);
  assert.equal(buy({...gone.run,removed:false},gone.deck,'remove',kind('Oak')),null,'five stay');assert.equal(buy(run,deck,'remove',kind('Yew')),null,'not in the pool');
  assert.equal(buy(gone.run,gone.deck,'nonsense'),null);assert.equal(buy(first.run,rich(first.deck,9),'tree0'),null,'no shop open');
  // What is bought works in the next hand.
  const only=leave(run,{...deck,pool:[kind('Yew')]});assert.ok(only.deck.hand.every(c=>c.s===kind('Yew')));assert.ok(hand.turn(only.deck,[],5).hand.every(c=>c.s===kind('Yew')));
  const cards=buy({...run,offers:{...run.offers,rule:'cards'}},deck,'rule');assert.equal(seeds(cards.deck),seeds(deck)-5);let next=leave(cards.run,cards.deck);assert.equal(next.deck.hand.length,4);assert.equal(hand.turn(next.deck,[],5).hand.length,4);
  const free=buy({...run,offers:{...run.offers,rule:'free'}},deck,'rule');next=leave(free.run,free.deck);d=next.deck;const costs=[];for(let k=0;k<3;k++){costs.push(hand.cost(d));const id=d.hand[k].id;d=hand.spend(d,id,hand.payable(d,id).slice(0,hand.cost(d)).map(c=>c.id))}costs.push(hand.cost(d));assert.deepEqual(costs,[0,0,1,2]);
  // A rule is offered until it is owned, then the other one, then none.
  let q=cards.run,e=rich(cards.deck,20);assert.equal(q.offers.rule,null);({run:q,deck:e}=leave(q,e));({run:q,deck:e}=round(q,e,1e9));assert.equal(q.offers.rule,'free');({run:q,deck:e}=buy(q,e,'rule'));({run:q,deck:e}=leave(q,e));({run:q}=round(q,e,1e9));assert.equal(q.offers.rule,null);
  assert.equal(J([run,deck]),was,'nothing old was changed');
}
console.log('Run: rounds, targets, prices, pool, land, rules and new offers OK');
