// The hand, the seed store and what a planting costs. Rules of the owner, 2026-12-17: three fresh cards a turn, no refill,
// first planting free, then 1, 2, 3 seeds. Children go to the store, never onto the board. A turn is one year here.
// deck {year, hand:[card|null], store:[card], plays, kept:[id], next}. Nothing in it is ever changed, every step gives a new deck.
// In a run (run.js) also: pool = the kinds the cards are dealt from, size = cards a turn, free2 = the second planting is free too.
// card {s,gift,genome} as in forest.js, plus id, and for a seed: born = its year of birth, by = its two parents.
import {makeRng} from '../../forestbloom-sim/src/rng.js';
import {KINDS,pure,childrenOf} from './forest.js';

const HAND=3,plain=({s,gift,genome,by})=>({s,gift,genome,...by&&{by}});
export const add=(deck,cards,born=deck.year)=>({...deck,store:[...deck.store,...cards.map((c,k)=>({...plain(c),id:deck.next+k,born}))],next:deck.next+cards.length});
const ALL=[...KINDS.keys()];
export const redeal=(deck,seed)=>{const rng=makeRng(seed*7919+13),{pool=ALL,size=HAND}=deck;return {...deck,hand:Array.from({length:size},(_,k)=>({...pure(pool[rng.int(pool.length)]),id:deck.next+k})),next:deck.next+size,plays:0}};
// The page starts with two children, so there is something to look at: Rowan that brings back what it clears, Oak that wakes. bare = a new game, no seeds. must = the kind the first hand has to hold.
export function open(seed,{bare,pool,must}={}){
  const child=(a,b)=>{const by=[a,b].map(n=>pure(KINDS.findIndex(k=>k.name===n)));return {...childrenOf(...by)[0],by}};
  const deck=redeal({...add({year:0,store:[],next:1,...pool&&{pool}},bare?[]:[child('Rowan','Linden'),child('Oak','Aspen')]),year:1,kept:[]},seed);
  return must===undefined||deck.hand.some(c=>c.s===must)?deck:{...deck,hand:deck.hand.map((c,k)=>k?c:{...pure(must),id:c.id})};
}
export const find=(deck,id)=>[...deck.hand,...deck.store].find(c=>c?.id===id)??null;
export const cost=deck=>deck.free2&&deck.plays===1?0:deck.plays;
const ready=(deck,c)=>c.born===undefined||c.born<deck.year;
export const payers=(deck,id,price=cost(deck))=>deck.store.filter(c=>c.id!==id&&!deck.kept.includes(c.id)&&ready(deck,c)).slice(0,price).map(c=>c.id);
export const missing=(deck,id)=>cost(deck)-payers(deck,id).length;
export const sleeps=(deck,id)=>!ready(deck,find(deck,id));
export function spend(deck,id){
  if(!find(deck,id)||sleeps(deck,id)||missing(deck,id))return deck;
  const gone=[id,...payers(deck,id)],store=deck.store.filter(c=>!gone.includes(c.id));
  return {...deck,hand:deck.hand.map(c=>c?.id===id?null:c),store,plays:deck.plays+1,kept:deck.kept.filter(k=>k!==id)};
}
// Pays a price that is not a planting. The same deck: too few seeds.
export function pay(deck,price){const gone=payers(deck,null,price);return gone.length<price?deck:{...deck,store:deck.store.filter(c=>!gone.includes(c.id))}}
export const keep=(deck,id)=>({...deck,kept:deck.kept.includes(id)?deck.kept.filter(k=>k!==id):[...deck.kept,id]});
export const turn=(deck,children,seed)=>{const full=add(deck,children);return redeal({...full,year:deck.year+1},seed)};
