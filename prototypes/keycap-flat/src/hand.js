// The hand, the store and what a planting costs. Rules of the owner: three fresh cards a turn, no refill (2026-12-17). The first tree of a year is free,
// then 1, 2, 3 cards, which the player chooses (2026-12-26): cards are the only money. Children go to the store, never onto the board. A turn is one year here.
// deck {year, hand:[card|null], store:[card], plays, next}. Nothing in it is ever changed, every step gives a new deck.
// In a run (run.js) also: pool = the kinds the cards are dealt from, size = cards a turn, free2 = the second planting is free too.
// card {s,gift,genome} as in forest.js, plus id, and in the store: born = its year of birth, by = its two parents.
import {makeRng} from '../../forestbloom-sim/src/rng.js';
import {KINDS,pure,childrenOf} from './forest.js';

const HAND=3,plain=({s,gift,genome,by})=>({s,gift,genome,...by&&{by}});
export const add=(deck,cards,born=deck.year)=>({...deck,store:[...deck.store,...cards.map((c,k)=>({...plain(c),id:deck.next+k,born}))],next:deck.next+cards.length});
const ALL=[...KINDS.keys()];
export const redeal=(deck,seed)=>{const rng=makeRng(seed*7919+13),{pool=ALL,size=HAND}=deck;return {...deck,hand:Array.from({length:size},(_,k)=>({...pure(pool[rng.int(pool.length)]),id:deck.next+k})),next:deck.next+size,plays:0}};
// The page starts with two children, so there is something to look at: Rowan that brings back what it clears, Oak that wakes. bare = a new game, nothing stored. must = the kind the first hand has to hold.
export function open(seed,{bare,pool,must}={}){
  const child=(a,b)=>{const by=[a,b].map(n=>pure(KINDS.findIndex(k=>k.name===n)));return {...childrenOf(...by)[0],by}};
  const deck=redeal({...add({year:0,store:[],next:1,...pool&&{pool}},bare?[]:[child('Rowan','Linden'),child('Oak','Aspen')]),year:1},seed);
  return must===undefined||deck.hand.some(c=>c.s===must)?deck:{...deck,hand:deck.hand.map((c,k)=>k?c:{...pure(must),id:c.id})};
}
export const find=(deck,id)=>[...deck.hand,...deck.store].find(c=>c?.id===id)??null;
export const cost=deck=>Math.max(0,deck.plays-(deck.free2?1:0));
const awake=(deck,c)=>c.born===undefined||c.born<deck.year;
export const sleeps=(deck,id)=>!awake(deck,find(deck,id));
// The cards that can pay for id: dealt or stored, not itself, not born this year.
export const payable=(deck,id=null)=>[...deck.hand,...deck.store].filter(c=>c&&c.id!==id&&awake(deck,c));
const fits=(deck,id,paid,price)=>paid.length===price&&new Set(paid).size===price&&paid.every(p=>payable(deck,id).some(c=>c.id===p));
const without=(deck,gone)=>({...deck,hand:deck.hand.map(c=>c&&gone.includes(c.id)?null:c),store:deck.store.filter(c=>!gone.includes(c.id))});
// Plants id and takes the chosen cards. The same deck: these cards do not fit.
export function spend(deck,id,paid=[]){
  if(!find(deck,id)||sleeps(deck,id)||!fits(deck,id,paid,cost(deck)))return deck;
  return {...without(deck,[id,...paid]),plays:deck.plays+1};
}
// Pays a price that is not a planting. The same deck: these cards do not fit.
export const pay=(deck,paid,price)=>fits(deck,null,paid,price)?without(deck,paid):deck;
export const turn=(deck,children,seed)=>{const full=add(deck,children);return redeal({...full,year:deck.year+1},seed)};
