// What a move did to lives, in words: who died and why, who took years from whom, what births cost. No drawing.
import {addLost} from './forest.js';

const num=v=>String(Math.round(v*10)/10),years=v=>num(v)+(num(v)==='1'?' year':' years');
const join=list=>list.length<2?list.join(''):list.slice(0,-1).join(', ')+' and '+list.at(-1);
// Trees of one name are counted, not said one by one.
const named=list=>join([...list.reduce((m,n)=>m.set(n,(m.get(n)??0)+1),new Map())].map(([n,k])=>k>1?k+' '+n+(/(ch|x|s)$/.test(n)?'es':'s'):n));
const many=list=>list.length>3?list.length+' trees':named(list);
const CAUSE={birth:'births',strangle:'strangling',toll:'waking'};
// "births took 4.8, strangling 2"
export const causes=lost=>Object.keys(CAUSE).filter(k=>lost?.[k]).map((k,n)=>CAUSE[k]+(n?' ':' took ')+num(lost[k])).join(', ');
const earlier=(lost,not)=>Object.keys(CAUSE).filter(k=>k!==not&&lost?.[k]).map(k=>' '+CAUSE[k][0].toUpperCase()+CAUSE[k].slice(1)+' had taken '+num(lost[k])+'.').join('');

const fate=d=>{
  const at='at '+d.lived+' of '+d.life+' years';
  if(d.how==='kill')return d.by+' strangled '+d.name+' to death, '+at+'.'+earlier(d.lost,'strangle');
  if(d.how==='toll')return d.by+' woke '+d.name+' for its last year, '+at+'.'+earlier(d.lost,'toll');
  return d.name+' died early, '+at+': '+causes(d.lost)+'.';
};

// "2.4 years to births, 2 to strangling"
const TO={birth:'births',strangle:'strangling',toll:'being woken'};
export const lostTo=lost=>Object.keys(TO).filter(k=>lost?.[k]).map((k,n)=>(n?num(lost[k]):years(lost[k]))+' to '+TO[k]).join(', ');

// result = what plant() or year() gave, board = the board it started from (with the planted tree), title = how a tree is called.
export function news(result,board,title){
  const dead=[],paid=[];
  for(const step of result.steps){
    for(const d of step.deaths){
      const was=board[d.i],stump=step.board[d.i];
      dead.push({i:d.i,how:d.how,name:title(was),by:d.how==='age'?'':title(board[d.by[0]]),lived:stump?.dead?stump.lived:was.age+(d.how==='age'),life:was.genome.lifespan,lost:addLost(was.lost,step.paid.filter(p=>p.i===d.i))});
    }
    for(const p of step.paid)paid.push({...p,name:title(board[p.i]),doer:title(board[p.by])});
    board=step.board;
  }
  const lines=[],say=(why,text)=>lines.push({why,text});
  // A tree that reached its full age died of old age, whatever it lost on the way.
  const old=dead.filter(d=>d.how==='age'&&d.lived>=d.life),early=dead.filter(d=>!old.includes(d));
  for(const d of early.slice(0,3))say('death',fate(d));
  if(early.length>3)say('death',(early.length-3)+' more '+(early.length>4?'trees':'tree')+' died early.');
  if(old.length)say('death',many(old.map(d=>d.name))+' died of old age.');
  const killed=new Set(dead.filter(d=>d.how!=='age').map(d=>d.i));
  for(const [why,verb] of [['strangle','strangled'],['toll','woke']]){
    const doers=new Map();
    for(const p of paid)if(p.why===why&&!killed.has(p.i)){const trees=doers.get(p.doer)??doers.set(p.doer,new Map()).get(p.doer),t=trees.get(p.i)??{name:p.name,years:0};t.years+=p.years;trees.set(p.i,t)}
    for(const [doer,trees] of doers){
      const list=[...trees.values()],same=list.every(t=>t.years===list[0].years);
      say(why,doer+' '+verb+' '+(same?many(list.map(t=>t.name))+': −'+years(list[0].years)+(list.length>1?' each':''):join(list.map(t=>t.name+' −'+years(t.years))))+'.');
    }
  }
  const parents=new Map();
  for(const p of paid)if(p.why==='birth'){const t=parents.get(p.i)??{name:p.name,years:0,kids:0};t.years+=p.years;t.kids++;parents.set(p.i,t)}
  const payers=[...parents.values()].sort((a,b)=>b.years-a.years);
  if(payers.length===1){const [t]=payers;say('birth',t.name+' paid '+years(t.years)+' for '+(t.kids>1?t.kids+' children':'a child')+'.')}
  else if(payers.length){
    // Parents of one name that paid the same stand together: "2 Lindens 0.8 each".
    const same=[...payers.reduce((m,t)=>{const k=t.name+' '+num(t.years),g=m.get(k)??{...t,n:0};g.n++;return m.set(k,g)},new Map()).values()],shown=same.length>3?same.slice(0,2):same,rest=payers.length-shown.reduce((n,g)=>n+g.n,0);
    say('birth','Births took years: '+join([...shown.map(g=>(g.n>1?named(Array(g.n).fill(g.name)):g.name)+' '+num(g.years)+(g.n>1?' each':'')),...(rest?[rest+' more trees']:[])])+'.');
  }
  return lines;
}
