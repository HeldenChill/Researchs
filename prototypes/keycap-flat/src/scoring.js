// Scores the demo board with the real simulator: copy the board in, run the waves, copy the board back.
// Points use Shape D, "score flows back" (owner, SF-6 to SF-8, 2026-12-19).
import {CONFIG} from '../../forestbloom-sim/src/config.js';
import {makeState,placeTree} from '../../forestbloom-sim/src/board.js';
import {emit,runWaves} from '../../forestbloom-sim/src/waves.js';
import {tickTimers,ageAndBlight} from '../../forestbloom-sim/src/season.js';
import {REACTION_PRESETS} from '../../forestbloom-sim/src/presets.js';
import {boardBreed} from '../../forestbloom-sim/src/boardbreed.js';
import {ruleOf,tagsOf,touches} from './true-rules.js';
import {childOf} from './genes.js';

// Sample lives of the demo: every tree is old at 6 and dead at 8. A stump stands one year.
export const N=6,LIFE=8,CFG={...CONFIG,boardSize:N,chainMode:'waves',presetSet:'reaction',scoring:'d',snagRot:2};
// Trees breed once they are older than half their life, then rest three years, as in the presets.
export const genomeOf=c=>({...structuredClone(REACTION_PRESETS[c.s]),tags:[...tagsOf(c)],rules:[structuredClone(ruleOf(c))],lifespan:LIFE,breedAge:LIFE/2,breedCooldown:3});

// Cell: null, {dead:true,blight,tags} or {s,m,g,age,wait,rest}: s, m and g say what it is, see genes.js. wait = years until its timer, rest = years until it can breed.
function open(board,soil,seed){
  const state=makeState(seed,CFG),who=new Map();
  board.forEach((c,i)=>{
    const x=i%N,y=Math.floor(i/N),cell=state.cells.get(x+','+y);cell.soil=soil[i];
    if(c?.dead)cell.snag={tags:c.tags??['deadwood'],blight:!!c.blight,age:1};
    else if(c){const every=ruleOf(c).when.every,tree=placeTree(state,genomeOf(c),x,y,{age:c.age,countdown:[c.wait??(every?every-c.age%every:0)]});tree.cooldown=c.rest??0;who.set(tree.id,{...c,i})}
  });
  return {state,who};
}
const kindOf=({s,m,g})=>g?{s,m,g}:{s,m};
const close=({state,who})=>{
  const cells=[...state.cells.values()];
  return {soil:cells.map(c=>c.soil),board:cells.map(({tree:t,snag})=>t?{...kindOf(who.get(t.id)),age:t.age,wait:t.countdown[0],...(t.cooldown>0&&{rest:t.cooldown})}:snag?{dead:true,blight:snag.blight,tags:snag.tags}:null)};
};
const place=t=>t.y*N+t.x;
// One run of waves. by = which fires of this run woke this one. parts = why its multiplier is what it is.
// deaths = trees removed by other trees, with the points of that kill.
function run({state,who},timers=[]){
  const from=state.chainLog.length,before=state.vitality,trees=[...state.trees];
  runWaves(state,timers);
  const log=state.chainLog.slice(from),fallen=new Map(),deaths=[],ruleBy=id=>ruleOf(who.get(id)),at=p=>trees.find(t=>t.x+','+t.y===p);
  // Points of one target before the multiplier: a fixed number, or its age times a number.
  const amount=e=>ruleBy(e.listenerId).do.find(d=>d.verb==='add'&&!d.to)?.amount,ageOf=(e,p)=>ruleBy(e.listenerId).filter?.tags.includes('deadwood')?0:at(p)?.age??0,worth=(e,p)=>{const a=amount(e);return a?.times?a.times*ageOf(e,p):a??0};
  for(const e of log){
    const killer=who.get(e.listenerId);if(!ruleOf(killer).do.some(d=>d.op==='remove'))continue;
    for(const p of e.targets){
      const t=at(p);if(!t||t.alive||fallen.has(t)||e.fizzled.includes(p))continue;
      fallen.set(t,e.wave);deaths.push({i:place(t),how:'kill',by:[killer.i],add:worth(e,p)*e.own});
    }
  }
  const parts=e=>{
    const me=trees.find(t=>t.id===e.listenerId),boosts=trees.filter(t=>t!==me&&!(fallen.get(t)<e.wave)).flatMap(t=>{
      const r=ruleBy(t.id),d=r.do.find(d=>d.verb==='boost');return d&&touches(r,me.x-t.x,me.y-t.y,me.genome.tags)?[{name:'boost',add:d.amount,from:place(t)}]:[]});
    const dirt=e.own-1-boosts.reduce((n,b)=>n+b.add,0);
    return [...(dirt>1e-9?[{name:'dirt',add:dirt,from:place(me)}]:[]),...boosts.sort((a,b)=>a.from-b.from)];
  };
  // What a tree counted: every counted cell once for each time it paid, and the points of one such piece.
  const counts=e=>{
    const a=amount(e);if(!(e.base>0))return {from:[],each:0};
    return {from:e.targets.flatMap(p=>{const [x,y]=p.split(',').map(Number);return Array(a.times?ageOf(e,p):1).fill(y*N+x)}),each:a.times??a};
  };
  return {gained:state.vitality-before,deaths,fires:log.map(e=>({i:who.get(e.listenerId).i,wave:e.wave-1,base:e.base,own:e.own,...counts(e),parts:parts(e),value:e.value,by:e.wakers.map(w=>log.indexOf(w)).filter(k=>k>=0)}))};
}
const result=(game,steps)=>({steps,gained:steps.reduce((n,s)=>n+s.gained,0),born:game.state.born.map(b=>[b.parent,b.partner].map(t=>game.who.get(t.id).i))});

// Children born since the last look. forced = by a tree's own rule, the others by growing side by side.
function births({state,who},forced){
  const cell=t=>who.get(t.id),from=state.told??0;state.told=state.born.length;
  return state.born.slice(from).map(b=>({by:[cell(b.parent).i,cell(b.partner).i],from:[cell(b.parent),cell(b.partner)].map(({s,m})=>({s,m})),card:childOf(b.child,cell(b.parent),cell(b.partner)),forced}));
}
// card: {s,m,g} or just the number of a kind.
export function plant(board,soil,i,card,seed){
  const game=open(board,soil,seed),{state,who}=game,c=typeof card==='number'?{s:card,m:card}:card,tree=placeTree(state,genomeOf(c),i%N,Math.floor(i/N));
  who.set(tree.id,{...kindOf(c),i});state.answered=new Set();emit(state,'neighbor planted',tree,tree,tree,'player');
  return result(game,[{...run(game),births:births(game,true),...close(game)}]);
}
// Same order as endSeason in the simulator: timers, age and blight, breeding, then what the deaths wake.
// breed: may trees breed because they stand side by side?
export function year(board,soil,seed,{breed=false}={}){
  const game=open(board,soil,seed),{state}=game,timers=tickTimers(state);
  state.answered=new Set();
  const first=run(game,timers);first.births=births(game,true);
  for(const t of state.trees){t.genome.lifespan=LIFE;t.worn=0} // breeding costs no life in the demo
  const blights=[...state.cells.values()].filter(c=>c.snag?.blight).map(c=>({x:c.x,y:c.y,tags:c.snag.tags}));
  const dead=ageAndBlight(state),sick=t=>state.cells.get(t.x+','+t.y).snag.blight,tagged=(t,b)=>t.genome.tags.some(g=>g!=='deadwood'&&g!=='blight'&&b.tags.includes(g));
  // A blighted stump takes every touching tree that shares a tag with it. The rest died of age.
  first.deaths.push(...dead.filter(sick).map(t=>({i:place(t),how:'blight',by:blights.filter(b=>Math.max(Math.abs(b.x-t.x),Math.abs(b.y-t.y))===1&&tagged(t,b)).map(place),add:0})),
    ...dead.filter(t=>!sick(t)).map(t=>({i:place(t),how:'age',by:[],add:0})));
  if(breed){boardBreed(state);first.births.push(...births(game,false))}
  const steps=[{...first,...close(game)}];
  for(const t of dead)emit(state,'death',t,null,t);
  const second=run(game);if(second.fires.length)steps.push({...second,births:births(game,true),...close(game)});
  return result(game,steps);
}
