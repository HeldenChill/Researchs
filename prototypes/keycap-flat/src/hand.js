// The hand, the seed store and what a planting costs. Rules of the owner, 2026-12-17: three fresh cards a turn, no refill,
// first planting free, then 1, 2, 3 seeds. Children go to the store, never onto the board. A turn is one year here.
// deck {year, hand:[card|null], store:[card], plays, kept:[id], next}. Nothing in it is ever changed, every step gives a new deck.
// card {s,m,g} as in genes.js, plus id, and for a seed: born = its year of birth, by = its two parents {s,m}.
import {breed} from '../../forestbloom-sim/src/breed.js';
import {makeRng} from '../../forestbloom-sim/src/rng.js';
import {genomeOf,CFG} from './scoring.js';
import {childOf,mixed} from './genes.js';

const HAND=3,plain=({s,m,g,by})=>({s,m,...g&&{g},...by&&{by}});
export const add=(deck,cards)=>({...deck,store:[...deck.store,...cards.map((c,k)=>({...plain(c),id:deck.next+k,born:deck.year}))],next:deck.next+cards.length});
const deal=(deck,seed)=>{const rng=makeRng(seed*7919+13);return {...deck,hand:Array.from({length:HAND},(_,k)=>{const s=rng.int(11);return {s,m:s,id:deck.next+k}}),next:deck.next+HAND,plays:0}};
// The game starts with two hybrids, so there is something to look at.
export function open(seed){
  const rng=makeRng(seed),hybrid=(a,b)=>{for(;;){const [x,y]=[a,b].map(s=>({s,m:s})),c=childOf(breed(genomeOf(x),genomeOf(y),rng,CFG),x,y);if(mixed(c)&&!c.g.fresh&&c.g.when!==c.s)return {...c,by:[x,y]}}};
  return deal({...add({year:0,store:[],next:1},[hybrid(0,7),hybrid(6,9)]),year:1,kept:[]},seed);
}
export const find=(deck,id)=>[...deck.hand,...deck.store].find(c=>c?.id===id)??null;
export const cost=deck=>deck.plays;
const ready=(deck,c)=>c.born===undefined||c.born<deck.year;
export const payers=(deck,id)=>deck.store.filter(c=>c.id!==id&&!deck.kept.includes(c.id)&&ready(deck,c)).slice(0,cost(deck)).map(c=>c.id);
export const missing=(deck,id)=>cost(deck)-payers(deck,id).length;
export const sleeps=(deck,id)=>!ready(deck,find(deck,id));
export function spend(deck,id){
  if(!find(deck,id)||sleeps(deck,id)||missing(deck,id))return deck;
  const gone=[id,...payers(deck,id)],store=deck.store.filter(c=>!gone.includes(c.id));
  return {...deck,hand:deck.hand.map(c=>c?.id===id?null:c),store,plays:deck.plays+1,kept:deck.kept.filter(k=>k!==id)};
}
export const keep=(deck,id)=>({...deck,kept:deck.kept.includes(id)?deck.kept.filter(k=>k!==id):[...deck.kept,id]});
export const turn=(deck,children,seed)=>{const full=add(deck,children);return deal({...full,year:deck.year+1},seed)};
