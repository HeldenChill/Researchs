// A run: five rounds of four turns, a target at the end of each, and a shop where seeds are the money. No page needed.
// run {seed,round,turn,state,offers,rich,removed,rerolls}. state: play, shop, won, lost. turn = years finished in this round.
// The deck carries what was bought: pool, size, free2. Nothing is ever changed, every step gives a new run and deck.
import {makeRng} from '../../forestbloom-sim/src/rng.js';
import * as hand from './hand.js';
import {KINDS,pure} from './forest.js';

export const ROUNDS=5,TURNS=4,REWARD=3,PRICE={tree:2,land:3,rule:5,remove:2,reroll:1},SOIL=4,LEAST=5;
// The score total a round has to end with. Measured with run-bot.mjs.
export const TARGETS=[80,2100,5200,9300,14000];
// Card styles as a reward: the target of this round, reached for the first time, gives this style (its place in card-styles.js). The last one is for a whole run.
export const PRIZE={1:1,2:2,3:3,5:4};
const kind=name=>KINDS.findIndex(k=>k.name===name),POOL=['Aspen','Birch','Oak','Maple','Linden','Sequoia'].map(kind);

export const start=seed=>({run:{seed,round:1,turn:0,state:'play',offers:null,rich:[],removed:false,rerolls:0},deck:hand.open(seed,{bare:true,pool:POOL,must:kind('Aspen')})});
// Moves are counted from here, so no two rounds share their luck.
export const luck=run=>run.seed+(run.round-1)*100;

function offer(run,deck,rule){
  const rng=makeRng(luck(run)*31+run.rerolls+77),[a,b]=rng.shuffle([...KINDS.keys()]),left=[deck.size>3?null:'cards',deck.free2?null:'free'].filter(Boolean);
  return {trees:[a,b],land:true,rule:rule===undefined?rng.pick(left)??null:rule};
}
// Called once a year has been told. After the last one of a round the target decides. Equal as shown is enough.
export function endTurn(run,deck,score,targets=TARGETS){
  if(run.state!=='play')return {run,deck};
  run={...run,turn:run.turn+1};if(run.turn<TURNS)return {run,deck};
  if(Math.round(score)<targets[run.round-1])return {run:{...run,state:'lost'},deck};
  if(run.round===ROUNDS)return {run:{...run,state:'won'},deck};
  const rng=makeRng(luck(run)+55),seeds=Array.from({length:REWARD},()=>pure(rng.pick(deck.pool)));
  deck={...hand.add(deck,seeds,deck.year-1),hand:[]};run={...run,state:'shop',removed:false,rerolls:0};
  return {run:{...run,offers:offer(run,deck)},deck};
}
export const priceOf=(run,what)=>what==='reroll'?PRICE.reroll+run.rerolls:PRICE[what.startsWith('tree')?'tree':what];
// What it costs, then what it does. null = not possible: sold, too few seeds, or no use.
export function buy(run,deck,what,arg){
  if(run.state!=='shop')return null;
  const o=run.offers,k={tree0:0,tree1:1}[what],able={tree0:o.trees[0]!==null,tree1:o.trees[1]!==null,land:o.land&&arg?.cell>=0&&arg.cell<36&&!run.rich.includes(arg.cell),rule:!!o.rule,
    remove:!run.removed&&deck.pool.length>LEAST&&deck.pool.includes(arg),reroll:true}[what];
  if(!able)return null;
  const paid=hand.pay(deck,priceOf(run,what));if(paid===deck)return null;
  if(k!==undefined)return {run:{...run,offers:{...o,trees:o.trees.map((t,n)=>n===k?null:t)}},deck:{...paid,pool:[...paid.pool,o.trees[k]]}};
  if(what==='land')return {run:{...run,rich:[...run.rich,arg.cell],offers:{...o,land:false}},deck:paid,soil:arg.soil.map((s,i)=>i===arg.cell?s+SOIL:s)};
  if(what==='rule')return {run:{...run,offers:{...o,rule:null}},deck:{...paid,...o.rule==='cards'?{size:4}:{free2:true}}};
  if(what==='remove'){const at=paid.pool.indexOf(arg);return {run:{...run,removed:true},deck:{...paid,pool:paid.pool.filter((_,n)=>n!==at)}}}
  const next={...run,rerolls:run.rerolls+1};return {run:{...next,offers:offer(next,paid,o.rule)},deck:paid};
}
export function leave(run,deck){
  if(run.state!=='shop')return {run,deck};
  const next={...run,round:run.round+1,turn:0,state:'play',offers:null};return {run:next,deck:hand.redeal(deck,luck(next)+99)};
}
