// Who gave a child which part of its rule. The simulator mixes four parts and the family, each from either parent.
//   does = the action    when = its time    where = its reach    whom = which targets, and how many
// A cell or card is {s,m} for a plain kind (s = kind, m = kind that gives the family color), plus g for a mixed rule:
//   g {rule,tags,when,where,whom,fresh}   when, where, whom = the kinds they came from, fresh = the part that mutated
import {rules,tags,ruleOf,tagsOf} from './true-rules.js';

export const PARTS=['does','when','where','whom'];
const read={does:r=>r.do,when:r=>r.when,where:r=>r.reach,whom:r=>[r.filter??null,r.pick??null]},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// For a mutated part: the parent whose part has the same words, only other numbers.
const words=v=>JSON.stringify(v,(k,x)=>typeof x==='number'?0:x);

export const origins=c=>({does:c.s,when:c.g?.when??c.s,where:c.g?.where??c.s,whom:c.g?.whom??c.s,tags:c.m});
// The other kind a child shows: the first part, or the color, that does not come from the kind that gave "does".
export const partner=c=>[c.g?.when,c.g?.where,c.g?.whom,c.m].find(k=>k!==undefined&&k!==c.s)??c.s;
export const mixed=c=>!!c.g&&PARTS.some(p=>origins(c)[p]!==c.s);
export function childOf({tags:family,rules:[rule]},a,b){
  let fresh=null;const from={};
  for(const p of PARTS){
    const value=read[p](rule),has=[a,b].filter(x=>same(read[p](ruleOf(x)),value));if(!has.length)fresh=p;
    const givers=(has.length?has:[a,b].filter(x=>words(read[p](ruleOf(x)))===words(value))).map(x=>origins(x)[p]);
    // Both parents have this part: credit the one that is not shown by "does" already.
    from[p]=givers.find(k=>k!==from.does)??givers[0]??origins(a)[p];
  }
  const fits=k=>same([...tags[k]].sort(),[...family].sort()),s=from.does,m=fits(s)?s:[a.m,b.m].find(fits)??tags.findIndex((_,k)=>fits(k));
  if(![a,b].some(x=>same([...tagsOf(x)],[...family])))fresh='tags';
  return same(rule,rules[s])&&fits(m)?{s,m}:{s,m,g:{rule,tags:[...family],when:from.when,where:from.where,whom:from.whom,fresh}};
}

// One line for any rule, in the words of the cards.
export function sentence(c){
  const r=ruleOf(c),[d]=r.do,add=r.do.find(x=>x.verb==='add'),dead=r.filter?.tags.includes('deadwood'),one=r.pick===1,each=add&&d.op!=='remove'&&add.to!=='soil';
  const family=dead?'dead tree':(r.filter?r.filter.tags.join(' or ')+' ':'')+'tree',who=(each?'each ':one?'one ':typeof r.pick==='number'?r.pick+' ':'')+family+(each||one?'':'s');
  const near=({range=1,shape='square'})=>shape==='cross'?'in a cross, '+range+(range>1?' cells':' cell')+' far':shape==='diagonal'?'on the diagonals, '+range+(range>1?' cells':' cell')+' far':range===1?'next to it':'up to '+range+' cells away';
  const where=r.reach.roots?r.when.always?'next to it':'joined by roots':(r.reach.parts??[r.reach]).map(near).join(' and '),them=who+' '+where;
  const points=add&&(add.amount?.times?add.amount.times+' for each year of its age':add.amount+(d.op==='remove'?' each':''));
  const does=d.op==='create child'?'breeds with '+them:d.op==='remove'?(dead?'clears ':'kills ')+them+(points?' and scores '+points:''):add?add.to==='soil'?'feeds the soil under '+them:'scores '+(add.amount?.times?add.amount.times+' per year of age':add.amount)+' for '+them:d.verb==='boost'?'adds '+d.amount+'× to '+them:d.verb==='activate'?'wakes '+them:'speeds up '+them;
  const {every,on,mature}=r.when,when=every?every===1?'every year':'every '+every+' years':on?{'neighbor planted':'when a tree is planted beside it',activate:'when woken',death:'when a tree dies in reach',remove:'when something in reach is removed',birth:'when a child is born in reach'}[on]:'';
  return does+(when?', '+when:'')+(mature?', once it is '+mature+' years old':'');
}
