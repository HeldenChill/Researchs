// The small board a card plays its rule on: the tree in the middle, helpers where it reaches, one tree it must leave alone.
import {rules,tags,ruleOf,reachOf} from './true-rules.js';
import {LIFE} from './scoring.js';

const AT=14,near=j=>j%6<5&&j<30; // the middle of the 5 by 5 cells that are shown
export function scene(cell){
  const rule=ruleOf(cell),want=rule.filter?.tags,board=Array(36).fill(null);board[AT]={s:cell.s,m:cell.m,...(cell.g&&{g:cell.g}),age:LIFE/2};
  const roots=rule.reach.roots&&!rule.when.always,open=roots?[15,16,13,20]:reachOf(board,AT).covered.filter(near),step=Math.ceil(open.length/4),spots=open.filter((_,k)=>k%step===0),fits=k=>!want||tags[k].some(t=>want.includes(t));
  // The first kind this rule can do something to. Oak, Yew and Rowan come first: one of each family.
  const kinds=[...new Set([0,7,4,...rules.keys()])],filled=helper=>{const b=[...board];for(const j of spots)b[j]=helper;return b};
  let best=want?.includes('deadwood')?filled({dead:true}):null;
  for(const k of kinds){if(best)break;if(fits(k)){const b=filled({s:k,m:k,age:3});if(reachOf(b,AT).hit.length)best=b}}
  best??=board;
  const free=roots?21:open.find(j=>!best[j]),odd=want?.includes('deadwood')?0:kinds.find(k=>!fits(k));
  if(want&&odd!==undefined&&free!==undefined)best[free]={s:odd,m:odd,age:3};
  const {hit,covered,edges,depth}=reachOf(best,AT);
  return {board:best,at:AT,hit:typeof rule.pick==='number'?hit.slice(0,rule.pick):hit,covered:covered.filter(near),edges,depth};
}
