// One board for all five events, and who hears each one. The simulator answers, not this file.
import {N,CFG,KINDS,pure,cardOf} from './forest.js';
import {makeState,placeTree} from '../../forestbloom-sim/src/board.js';
import {emit,runWaves} from '../../forestbloom-sim/src/waves.js';
import {covers} from '../../forestbloom-sim/src/reach.js';
import {EVENTS} from './event-beats.js';

export {N};
const at=(x,y)=>y*N+x,kind=name=>KINDS.findIndex(k=>k.name===name);
const living=(name,age)=>({...pure(kind(name)),age,worn:0,rest:0});
export const BOARD=Array(N*N).fill(null);
for(const [x,y,name,age] of [
  [1,0,'Cypress',5],[4,0,'Hawthorn',5],
  [1,1,'Maple',7],[2,1,'Maple',7],[4,1,'Walnut',5],[3,2,'Oak',5],
  [5,3,'Elder',5],
  [0,4,'Aspen',5],[4,4,'Rowan',5],
  [3,5,'Alder',8]
])BOARD[at(x,y)]=living(name,age);
BOARD[at(5,4)]={dead:true,...pure(kind('Birch')),lived:4,stood:1};

// source = where the event happens. A birth has two parents. card = the tree that is planted or born.
export const SCENES={
  planted:{source:[at(1,4)],card:living('Sequoia',0)},
  woken:{source:[at(4,1)]},
  death:{source:[at(3,5)]},
  cleared:{source:[at(5,4)],by:at(4,4)},
  birth:{source:[at(1,1),at(2,1)],card:living('Maple',0)}
};
export const nameOf=(i,board=BOARD)=>KINDS[board[i].s].name;

// The board as the simulator holds it. without = a cell that is left empty.
function open(without,board=BOARD){
  const state=makeState(1,CFG),trees=new Map();
  board.forEach((c,i)=>{
    if(!c||i===without)return;const x=i%N,y=Math.floor(i/N);
    if(c.dead){state.cells.get(x+','+y).snag={tags:['deadwood'],blight:false,fromId:1000+i,age:c.stood,lived:c.lived,genome:c.genome};return}
    trees.set(i,placeTree(state,c.genome,x,y,{age:c.age,countdown:[ruleEvery(c)]}));
  });
  return {state,trees};
}
const ruleEvery=c=>c.genome.rules[0].when.every??0;
// A tree whose act is only points carries its number.
const scores=rule=>rule.do.every(d=>d.verb==='add'&&!d.to);
const cellAt=i=>({x:i%N,y:Math.floor(i/N)});

// Sends the one event and reads who answered it. points = what that tree scored, 0 if its act does something else.
export function heard(key){
  const {source,card,by}=SCENES[key],[a,b]=source,dies=key==='death'?a:-1;
  const {state,trees}=open(dies);let seeds=[];
  if(key==='planted'){const t=placeTree(state,card.genome,a%N,Math.floor(a/N));emit(state,'neighbor planted',t,t,t,'player')}
  else if(key==='woken')seeds=[{tree:trees.get(a),i:0}];
  else if(key==='death'){const t={id:1000+a,...cellAt(a)};state.cells.get(t.x+','+t.y).snag={tags:['deadwood'],blight:false,fromId:t.id,age:0,lived:BOARD[a].age,genome:BOARD[a].genome};emit(state,'death',t,null,t)}
  else if(key==='cleared'){state.cells.get(a%N+','+Math.floor(a/N)).snag=null;emit(state,'remove',1000+a,trees.get(by),cellAt(a))}
  else emit(state,'birth',trees.get(a),trees.get(b),trees.get(a));
  runWaves(state,seeds);
  const cellOf=new Map([...trees].map(([i,t])=>[t.id,i]));
  return state.chainLog.filter(e=>e.event===EVENTS[key].on).map(e=>{const i=cellOf.get(e.listenerId);return {i,points:scores(BOARD[i].genome.rules[0])?Math.round(e.gained):0}}).sort((p,q)=>p.i-q.i);
}

// ---------- moments ----------
// The board after one moment: a card stands, a tree is a stump, stumps are gone. A tree that still stands is not cleared.
export function apply(board,m){
  if(!['planted','death','cleared'].includes(m.key))return board;
  const next=[...board];
  for(const i of m.from){const c=next[i];next[i]=m.key==='planted'?m.card:m.key==='cleared'?(c?.dead?null:c):{dead:true,s:c.s,gift:c.gift,genome:c.genome,lived:c.age,stood:0}}
  return next;
}
// One event alone, on the sparse board.
export function single(key,nobody=false){
  const {source,card,by}=SCENES[key];
  return {board:BOARD,waves:[[{key,from:source,by,card,how:key==='death'?'age':undefined,to:nobody?[]:heard(key)}]]};
}

// ---------- a real chain ----------
// Two groups of trees: one hangs on the Aspen's roots, the other hears nothing until the Elder wakes it.
export const CHAIN=Array(N*N).fill(null);
for(const [x,y,name,age] of [
  [0,3,'Aspen',5],[1,2,'Linden',6],[0,1,'Maple',7],[1,1,'Cypress',6],[1,4,'Strangler Fig',6],[2,4,'Maple',8],[2,3,'Rowan',6],[0,5,'Oak',6],[2,2,'Sequoia',5],
  [4,4,'Elder',5],[5,4,'Hawthorn',5],[5,3,'Walnut',5],[4,5,'Yew',6],[4,2,'Sequoia',11]
])CHAIN[at(x,y)]=living(name,age);
CHAIN[at(3,3)]={dead:true,...pure(kind('Birch')),lived:4,stood:1};

// One Birch is planted. Everything after that is the simulator's: its events are read as it sends them.
export function chainDemo(){
  const {state,trees}=open(-1,CHAIN),card=living('Birch',0),p=at(0,2),sent=[];
  let list=state.events;
  const heardToo=a=>{a.push=function(...x){sent.push(...x);return Array.prototype.push.apply(this,x)};return a};
  heardToo(list);Object.defineProperty(state,'events',{get:()=>list,set:v=>{list=heardToo(v)}});
  const planted=placeTree(state,card.genome,p%N,Math.floor(p/N));trees.set(p,planted);
  const cellOf=new Map([...trees].map(([i,t])=>[t.id,i])),cardAt=id=>cellOf.get(id)===p?card:CHAIN[cellOf.get(id)];
  emit(state,'neighbor planted',planted,planted,planted,'player');runWaves(state,[]);

  const taken=new Set(),moments=new Map();
  const reaches=(entry,cell)=>{const i=cellOf.get(entry.listenerId),rule=cardAt(entry.listenerId).genome.rules[0],dx=cell.x-i%N,dy=cell.y-Math.floor(i/N);return rule.reach.roots?Math.max(Math.abs(dx),Math.abs(dy))<=1:!dx&&!dy||covers(rule.reach,dx,dy)};
  for(const e of sent){
    const wave=e.by?.wave??0,here=e.cell.y*N+e.cell.x;
    const listeners=state.chainLog.filter(x=>!taken.has(x)&&x.wave===wave+1&&x.event===e.type&&(e.type==='activate'?x.listenerId===e.affectedId:(!e.by||x.wakers.includes(e.by))&&reaches(x,e.cell)));
    for(const x of listeners)taken.add(x);
    // News of the same kind from the same tree is one moment. Every death is its own.
    const id=[wave,e.type,e.type==='death'?here:e.type==='remove'?e.affectedId:e.type==='birth'?e.sourceId+'+'+e.affectedId:e.sourceId].join();
    if(!moments.has(id)){
      const key=Object.keys(EVENTS).find(k=>EVENTS[k].on===e.type),m={key,wave,from:[],to:[]};
      if(key==='planted')Object.assign(m,{from:[p],card});
      if(key==='woken')Object.assign(m,{from:[cellOf.get(e.sourceId)],by:cellOf.get(e.sourceId)});
      if(key==='death')Object.assign(m,{from:[here],how:e.by?.listenerId===e.sourceId?'toll':'kill'});
      if(key==='cleared')m.by=cellOf.get(e.affectedId);
      if(key==='birth'){const child=state.born.find(b=>b.parent.id===e.sourceId).child;Object.assign(m,{from:[cellOf.get(e.sourceId),cellOf.get(e.affectedId)],card:cardOf(child,cardAt(e.sourceId),cardAt(e.affectedId))})}
      moments.set(id,m);
    }
    const m=moments.get(id);if(m.key==='cleared')m.from.push(here);
    for(const x of listeners)m.to.push({i:cellOf.get(x.listenerId),points:scores(cardAt(x.listenerId).genome.rules[0])?Math.round(x.gained):0});
  }
  const waves=[];
  // A waking that nobody answers has nothing to show.
  for(const {wave,...m} of moments.values())if(m.key!=='woken'||m.to.length)(waves[wave]??=[]).push(m);
  return {board:CHAIN,waves:waves.filter(Boolean)};
}
