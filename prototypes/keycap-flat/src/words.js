// What a tree says about itself, read from the simulator's own rule: signs, their numbers, one sentence, and where luck changed it.
import {KINDS,CFG,ruleOf} from './forest.js';
import {mergeTrees,abilitiesOf,abilityOf,clearsAndBears,isHub} from '../../forestbloom-sim/src/merge.js';
import {groupOf as groupOfRule} from '../../forestbloom-sim/src/groups.js';

export {ruleOf};
export const groupOf=c=>groupOfRule(ruleOf(c));
export const priceOf=rule=>rule.do.some(d=>d.verb==='activate')?rule.do.find(d=>d.to==='lifespan'):undefined; // years a woken tree pays
const SIGN={points:'points',boost:'boost',soil:'feed',clear:'clear',birth:'child',life:'strangle'};
const sizeOf=(d,name,price)=>name==='wake'?price?String(-price.amount):'':name==='life'?String(-d.amount):name==='boost'?'+'+d.amount:typeof d.amount==='object'?'×'+d.amount.times:d.amount===undefined?'':String(d.amount);
// One entry per thing it does. Years in a rule that wakes are the price of waking, whoever they came from: the simulator takes them only then.
export function doesOf(genome){
  const [rule]=genome.rules,price=priceOf(rule);
  return abilitiesOf(rule).map(d=>({d,name:abilityOf(d)})).filter(x=>!(x.name==='life'&&price)).map(({d,name})=>({d,name,sign:name==='wake'?price?'hurry':'wake':SIGN[name],size:sizeOf(d,name,price),
    worth:name==='wake'?price?-price.amount:0:name==='life'?-d.amount:typeof d.amount==='object'?d.amount.times:d.amount??0}));
}
export const signsOf=c=>doesOf(c.genome).map(x=>x.sign),sizesOf=c=>doesOf(c.genome).map(x=>x.size);

// Arrows: 1 better, -1 worse than the tree as it is drawn, or than the child of the two drawn kinds without luck.
const reachOf=genome=>(genome.rules[0].reach.parts?.[0]??genome.rules[0].reach).range??0;
export function drift({s,gift,genome}){
  const base=gift===null?KINDS[s]:mergeTrees(KINDS[s],KINDS[gift],CFG.recipes??['birth']),was=doesOf(base),every=g=>g.rules[0].when.every;
  return {life:Math.sign(genome.lifespan-base.lifespan),range:Math.sign(reachOf(genome)-reachOf(base)),when:every(genome)&&every(base)?Math.sign(every(base)-every(genome)):0,
    abilities:doesOf(genome).map(({sign,worth},k)=>was[k]?.sign===sign?Math.sign(worth-was[k].worth):0)};
}

const many=(n,one)=>n+' '+one+(n===1?'':'s');
const span=({range=1,shape='square'})=>shape==='cross'?'in a cross, '+many(range,'cell')+' far':shape==='diagonal'?'on the diagonals, '+many(range,'cell')+' far':range===1?'next to it':'up to '+range+' cells away';
// One line for any rule, in the words of the cards.
export function sentence(c){
  const rule=ruleOf(c),{when,reach,filter,pick}=rule,parts=reach.parts??[reach],own=!reach.roots&&parts.every(p=>p.range===0),price=priceOf(rule),dead=filter?.tags.includes('deadwood');
  const tree=(dead?'dead ':filter?filter.tags.join(' or ')+' ':'')+'tree',where=reach.roots?when.always?'next to it':'joined by roots':parts.map(span).join(' and '),one=pick===1,years=d=>many(-d.amount,'year');
  const the='the oldest '+tree+' '+where,some=pick==='per group'?'one tree of each group '+where:null,each=one?the:some??'each '+tree+' '+where,all=one?the:some??'all '+tree+'s '+where,trees=one?the:some??tree+'s '+where;
  const pays=price?(one?', which pays ':', each pays ')+years(price)+' of its life':'',amount=d=>typeof d.amount==='object'?d.amount.times+' per year of ':d.amount;
  const first={
    points:d=>'scores '+(own?typeof d.amount==='object'?amount(d)+'its own age':d.amount:(typeof d.amount==='object'?amount(d)+'age':d.amount)+' for '+each),
    boost:d=>'adds '+d.amount+'× to scoring and waking '+trees,wake:()=>'wakes '+all+pays,birth:()=>isHub(rule)?'lets the '+trees+' breed with each other':'breeds with '+the,clear:()=>'clears '+trees,
    soil:d=>'adds '+d.amount+' soil under '+(own?'itself':trees),life:d=>'strangles '+each+', takes '+years(d)+' of its life'
  },then={
    points:d=>'scores '+(typeof d.amount==='object'?amount(d)+(one?'its age':'age of each'):d.amount+(one?'':' for each')),
    wake:()=>'wakes '+(one?'it':'them')+pays,birth:()=>isHub(rule)?'lets them breed with each other':clearsAndBears(rule)?'gives back the card of the longest-lived one':'breeds with '+(one?'it':'the oldest of them'),
    boost:d=>'adds '+d.amount+'× to '+(one?'it':'each'),clear:()=>'clears '+(one?'it':'them'),soil:d=>'adds '+d.amount+' soil under '+(own?'itself':one?'it':'each'),life:d=>'takes '+years(d)+(one?' of its life':' of life from each')
  };
  const near=reach.roots||Math.max(...parts.map(p=>p.range??1))<2?'beside it':'in its reach';
  const start=when.every?when.every===1?'every year':'every '+when.every+' years':when.on?{'neighbor planted':'when a tree is planted '+near,activate:'when woken',death:'when a tree dies '+near,remove:'when a dead tree '+near+' is cleared',birth:'when a tree is born '+near}[when.on]:'';
  return doesOf(c.genome).map(({d,name},k)=>(k?then:first)[name](d)).join(' and ')+(start?', '+start:'')+(when.mature?', once it is '+when.mature+' years old':'');
}
