// A run: five rounds, six turns in the first two and four after that, a target at the end of each, and a shop where cards are the money. No page needed.
// run {seed,round,turn,state,offers,rich,removed,rerolls}. state: play, shop, won, lost. turn = years finished in this round.
// offers {trees:[kind|null,kind|null], plain, special, rule}. plain, special = a ground (grounds.js) or null, plain can also be 'rich'.
// The deck carries what was bought: pool, size, free2 (the second tree of a year is free too, then 1, 2). Nothing is ever changed, every step gives a new run and deck.
import {makeRng} from '../../forestbloom-sim/src/rng.js';
import * as hand from './hand.js';
import {KINDS,pure,noLand} from './forest.js';
import {GROUNDS} from './grounds.js';
import {CLAY_YEARS} from '../../forestbloom-sim/src/ground.js';

export const ROUNDS=5,TURNS=[6,6,4,4,4],REWARD=3,PRICE={tree:2,plain:1,rich:3,special:3,slow:2,rule:5,remove:2,reroll:1},SOIL=4,WELL=2,LEAST=5; // WELL = soil a Well brings: a run has hardly any other. slow = price of the two in SLOW
// The score total a round has to end with. Measured with run-bot.mjs. The first three are low enough for its bots first and learning, the last two are for the bots that search.
export const TARGETS=[300,2500,8000,18000,35000];
// Card styles as a reward: the target of this round, reached for the first time, gives this style (its place in card-styles.js). The last one is for a whole run.
export const PRIZE={1:1,2:2,3:3,5:4};
const kind=name=>KINDS.findIndex(k=>k.name===name),POOL=['Aspen','Birch','Oak','Maple','Linden','Sequoia'].map(kind);

const PLAIN=Object.keys(GROUNDS).filter(k=>GROUNDS[k].kind==='plain');
// The special grounds whose rules are built.
export const SOLD=['frost','memory','seedbed','twin','warm','wild','burrow','echo','well'];
// Three patches of three cells side by side, each another plain dirt.
export function startLand(seed){
  const rng=makeRng(seed*17+5),land=noLand(),free=i=>!land.ground[i],beside=i=>[i%6>0?i-1:-1,i%6<5?i+1:-1,i-6,i+6].filter(j=>j>=0&&j<36&&free(j));
  for(const kind of rng.shuffle(PLAIN).slice(0,3)){
    let patch=[];while(patch.length<3){const from=patch.length?patch.flatMap(beside).filter(j=>!patch.includes(j)):[...Array(36).keys()].filter(free);patch=from.length?[...patch,rng.pick(from)]:[]}
    for(const i of patch)land.ground[i]={kind};
  }
  return land;
}
export const start=seed=>({run:{seed,round:1,turn:0,state:'play',offers:null,rich:[],removed:false,rerolls:0},deck:hand.open(seed,{bare:true,pool:POOL,must:kind('Aspen')}),land:startLand(seed)});
// Moves are counted from here, so no two rounds share their luck.
export const luck=run=>run.seed+(run.round-1)*100;

function offer(run,deck,rule,old={}){
  const rng=makeRng(luck(run)*31+run.rerolls+77),[a,b]=rng.shuffle([...KINDS.keys()]),left=[deck.size>3?null:'cards',deck.free2?null:'free'].filter(Boolean);
  const rest={trees:[a,b],rule:rule===undefined?rng.pick(left)??null:rule},other=(list,was)=>rng.pick(list.filter(k=>k!==was));
  return {...rest,plain:other([...PLAIN,'rich'],old.plain),special:other(SOLD,old.special)};
}
// Called once a year has been told. After the last one of a round the target decides. Equal as shown is enough.
export function endTurn(run,deck,score,targets=TARGETS,turns=TURNS){
  if(run.state!=='play')return {run,deck};
  run={...run,turn:run.turn+1};if(run.turn<turns[run.round-1])return {run,deck};
  if(Math.round(score)<targets[run.round-1])return {run:{...run,state:'lost'},deck};
  if(run.round===ROUNDS)return {run:{...run,state:'won'},deck};
  const rng=makeRng(luck(run)+55),gift=Array.from({length:REWARD},()=>pure(rng.pick(deck.pool)));
  deck={...hand.add(deck,gift,deck.year-1),hand:[]};run={...run,state:'shop',removed:false,rerolls:0};
  return {run:{...run,offers:offer(run,deck)},deck};
}
const SLOW=['warm','memory']; // measured with run-bot.mjs: these two pay little in a run
export const priceOf=(run,what)=>what==='reroll'?PRICE.reroll+run.rerolls:PRICE[what.startsWith('tree')?'tree':what==='plain'&&run.offers.plain==='rich'?'rich':what==='special'&&SLOW.includes(run.offers.special)?'slow':what];
// New ground over an end of a Burrow ends the other end too.
function lay(ground,kind,cell,to){
  const ends=kind==='burrow'?[cell,to]:[cell];
  return ground.map((g,i)=>i===cell?{kind,...kind==='burrow'&&{link:to}}:ends[1]===i?{kind,link:cell}:g?.kind==='burrow'&&ends.includes(g.link)?null:g);
}
// Lays a ground, without a price. Back come only those of soil, land and board that changed. Clay gives a standing tree its years at once.
export function put(kind,{cell,to,soil,land,board}){
  if(kind==='rich')return {soil:soil.map((s,i)=>i===cell?s+SOIL:s)};
  const tree=board?.[cell],next={land:{...land,ground:lay(land.ground,kind,cell,to)}};
  if(kind==='well')next.soil=soil.map((s,i)=>i===cell?s+WELL:s);
  return kind==='clay'&&tree&&!tree.dead?{...next,board:board.map((c,i)=>i===cell?{...c,worn:(c.worn??0)-CLAY_YEARS}:c)}:next;
}
// Two cells a Burrow can join: they must not touch.
export const apart=(a,b)=>Math.max(Math.abs(a%6-b%6),Math.abs(Math.floor(a/6)-Math.floor(b/6)))>1;
// What it costs, then what it does. paid = the cards chosen for it. null = not possible: sold, no use, or the cards do not fit the price.
// arg for a ground: {cell,soil,land,board}, for Burrow also to = its other cell. Back come only those of soil, land and board that changed.
export function buy(run,deck,what,arg,paid=[]){
  if(run.state!=='shop')return null;
  const o=run.offers,k={tree0:0,tree1:1}[what],kind=what==='plain'||what==='special'?o[what]:null,{cell,to,soil,land,board}=kind&&arg||{};
  const fits=kind&&cell>=0&&cell<36&&(kind==='rich'?!run.rich.includes(cell):kind==='burrow'?to>=0&&to<36&&apart(cell,to)&&land.ground[cell]?.link!==to:land.ground[cell]?.kind!==kind),able={tree0:o.trees[0]!==null,tree1:o.trees[1]!==null,plain:fits,special:fits,rule:!!o.rule,
    remove:!run.removed&&deck.pool.length>LEAST&&deck.pool.includes(arg),reroll:true}[what];
  if(!able)return null;
  const left=hand.pay(deck,paid,priceOf(run,what));if(left===deck)return null;
  if(k!==undefined)return {run:{...run,offers:{...o,trees:o.trees.map((t,n)=>n===k?null:t)}},deck:{...left,pool:[...left.pool,o.trees[k]]}};
  if(kind){
    const sold={...run,offers:{...o,[what]:null},rich:kind==='rich'?[...run.rich,cell]:run.rich};
    return {run:sold,deck:left,...put(kind,{cell,to,soil,land,board})};
  }
  if(what==='rule')return {run:{...run,offers:{...o,rule:null}},deck:{...left,...o.rule==='cards'?{size:4}:{free2:true}}};
  if(what==='remove'){const at=left.pool.indexOf(arg);return {run:{...run,removed:true},deck:{...left,pool:left.pool.filter((_,n)=>n!==at)}}}
  const next={...run,rerolls:run.rerolls+1};return {run:{...next,offers:offer(next,left,o.rule,o)},deck:left};
}
export function leave(run,deck){
  if(run.state!=='shop')return {run,deck};
  const next={...run,round:run.round+1,turn:0,state:'play',offers:null};return {run:next,deck:hand.redeal(deck,luck(next)+99)};
}
