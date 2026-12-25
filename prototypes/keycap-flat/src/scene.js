// The small board a card plays its rule on: the tree in the middle, helpers where it reaches, one tree it must leave alone.
import {KINDS,pure,ruleOf,reachOf} from './forest.js';
import {groupOf} from './words.js';

const AT=14,near=j=>j%6<5&&j<30; // the middle of the 5 by 5 cells that are shown
const grown=s=>({...pure(s),age:Math.min(3,KINDS[s].lifespan-2),worn:0}),dead=s=>({dead:true,...pure(s),lived:6,stood:1});
export function scene(cell){
  const rule=ruleOf(cell),want=rule.filter?.tags,board=Array(36).fill(null),old=want?.includes('deadwood');board[AT]={s:cell.s,gift:cell.gift,genome:cell.genome,age:Math.floor(cell.genome.lifespan/2),worn:0};
  const roots=rule.reach.roots&&!rule.when.always,open=roots?[15,16,13,20]:reachOf(board,AT).covered.filter(j=>near(j)&&j!==AT),step=Math.ceil(open.length/4),spots=open.filter((_,k)=>k%step===0),fits=k=>!want||want.includes(groupOf(pure(k)));
  // The first kinds this rule can do most with. Oak, Yew, Linden and Birch come first: one of each group.
  const kinds=[...new Set([0,7,3,1,...KINDS.keys()])],filled=(...helpers)=>{const b=[...board];spots.forEach((j,k)=>b[j]=helpers[k%helpers.length]);return b};
  const tries=rule.pick==='per group'?[filled(...[0,7,3,1].map(grown))]:old?[filled(dead(0),dead(7))]:kinds.filter(fits).map(k=>filled(grown(k)));
  const worth=b=>new Set([...reachOf(b,AT).acts.values()].flat()).size;let best=board,most=0;for(const b of tries){const n=worth(b);if(n>most){best=b;most=n}}
  const free=roots?21:open.find(j=>!best[j]),odd=old?0:kinds.find(k=>!fits(k));
  if(want&&odd!==undefined&&free!==undefined)best[free]=grown(odd);
  const {covered,...rest}=reachOf(best,AT);return {board:best,at:AT,covered:covered.filter(near),...rest};
}
