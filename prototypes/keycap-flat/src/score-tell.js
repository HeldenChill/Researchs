// The score of one step told as short stages, for the score study page. No drawing here.
// The rule is the game's: a tree adds its own points and what it received, multiplies, and hands on. The simulator multiplies by the number
// of wakers and then splits by it, which cancels. So here a tree gives its full result to every tree that woke it.
//   stages  one for each tree that collects, the farthest first: {hub, wave, rows, sum, parts, mult, result}
//           hub = -1: nobody collects, the trees that nobody woke are added up
//   rows    {s, cells:[{i,v}], add, own, carried}   own = the collecting tree's own points, carried = the stage whose result comes in
import {between as cellsBetween} from './event-beats.js';
export function tell(fires,board){
  const gives=f=>f.value/Math.max(1,f.by.length),stages=[],hubs=new Map();
  const stage=(hub,wave,pays,parts,mult)=>{
    const groups=new Map();
    for(const p of pays){const key=p.i===hub?'own':hubs.has(p.i)?'hub'+p.i:p.s;if(!groups.has(key))groups.set(key,{s:p.s,cells:[],own:key==='own',carried:p.i!==hub&&hubs.has(p.i)?hubs.get(p.i):-1,v:0});const g=groups.get(key);g.cells.push({i:p.i,v:p.v});g.v+=p.v}
    const rows=[...groups.values()].sort((a,b)=>(b.carried>=0)-(a.carried>=0)||b.own-a.own||b.v-a.v);
    let sum=0;for(const r of rows){const was=Math.round(sum);sum+=r.v;r.add=Math.round(sum)-was} // cut from the running sum, so shown numbers add up
    if(hub>=0)hubs.set(hub,stages.length);
    stages.push({hub,wave,rows,sum,parts,mult,result:sum*mult});
  };
  for(const f of [...fires].reverse()){
    const me=fires.indexOf(f),got=fires.filter(c=>c.value>0&&c.by.includes(me));if(!got.length)continue;
    stage(f.i,f.wave,[...(f.base>0?[{i:f.i,s:board[f.i].s,v:f.base}]:[]),...got.map(c=>({i:c.i,s:board[c.i].s,v:gives(c)}))],f.parts,f.own);
  }
  const roots=fires.filter(f=>!f.by.length&&f.value>0);
  if(roots.length>1||roots.some(f=>!hubs.has(f.i)))stage(-1,-1,roots.map(f=>({i:f.i,s:board[f.i].s,v:f.value})),[],1);
  return stages;
}

export const FLY=190,NEXT=45; // a point's way, and the time between two trees of one kind
// When everything happens, in ms. one = the look with a single number, which visits tree after tree.
export function timing(stages,waves,one){
  const q=stages.length>2?.68:1,woken=330;let at=woken+waves*190+140;
  const list=stages.map((s,k)=>{
    const from=at,last=k===stages.length-1,rows=[];let landed=at;
    for(const r of s.rows){
      if(r.carried===k-1&&k){rows.push(at);landed=at;at+=130*q;continue} // it is there already
      rows.push(at);landed=at+FLY+NEXT*(r.cells.length-1);at+=one?135*q*r.cells.length:230*q;
    }
    at=Math.max(landed,at)+(one?60:0);
    const parts=s.parts.map((_,n)=>at+60+n*130*q);if(parts.length)at=parts.at(-1)+FLY;
    const done=at+(s.mult===1?80:210*q);at=done+(last?700:260*q);
    return {from,rows,parts,done};
  });
  const fly=at,land=fly+330;return {woken,stages:list,boom:list.at(-1).done,fly,land,falls:land+120,leave:land+1100,end:land+1400};
}

// When the points of several trees leave for the one that woke them, and how long each is on its way: one plan for each event set.
// The news went out in this way, the points come home in it. Gives {at, ms} for each cell.
const SIDE=6,apart=(a,b)=>Math.hypot(a%SIDE-b%SIDE,Math.floor(a/SIDE)-Math.floor(b/SIDE)),even=ms=>cells=>cells.map((_,j)=>({at:j*60,ms}));
export const TREAD=120; // one tile of Steps
export const wayBack=(a,b)=>[a,...cellsBetween({key:'woken',from:[a]},b),b];
export const PLANS={
  icon:even(340),carry:even(400),trail:even(380),
  steps:(cells,home)=>cells.map((c,j)=>({at:j*Math.min(TREAD,1000/cells.length),ms:TREAD*(wayBack(c,home).length-1)})),
  split:cells=>cells.map(()=>({at:0,ms:cells.length>1?560:340})),
  // The ring starts half a cell outside the farthest tree. Each number goes along as the ring passes it, so all arrive together.
  ripple:(cells,home)=>{const reach=Math.max(...cells.map(c=>apart(c,home)))+.5,pace=Math.min(150,800/reach);return cells.map(c=>{const d=apart(c,home);return {at:(reach-d)*pace,ms:d*pace,pace,reach}})},
  queue:(cells,home)=>{const near=[...cells].sort((a,b)=>apart(a,home)-apart(b,home)),gap=Math.min(130,900/cells.length);return cells.map(c=>({at:near.indexOf(c)*gap,ms:320}))}
};

// The look with merging numbers. The farthest trees show their points together, fly into the tree that woke them, are multiplied there, and run on.
// All branches do this at the same time, one step of the chain after the other.
//   trees   {i, own, mult, result, show, sums, steps, done, lit, goes:[{at,to}]}   group = all that go to the same tree at the same time, sums = its number over time, steps = when each multiplier part comes
//   end     where the branches meet: the only first tree, or the planted one. None: several first trees and no planting, each pays by itself
// plan = when the numbers leave for the tree that collects, and how long each is on its way.
export function merging(fires,waves,planted,plan=cells=>cells.map((_,j)=>({at:j*60,ms:280}))){
  const all=fires.map((f,k)=>({i:f.i,wave:f.wave,own:f.base,mult:f.own,parts:f.parts,pays:f.value>0,result:f.value/Math.max(1,f.by.length),from:fires.flatMap((c,n)=>c.value>0&&c.by.includes(k)?[n]:[]),sums:[],goes:[]}));
  const woken=330,trees=all.filter(n=>n.pays),first=trees.filter(n=>!n.wave);const q=Math.max(...trees.map(n=>n.wave))>2?.6:1; // a long chain takes shorter breaths
  let at=woken+waves*190+140;
  const pop=list=>{list.forEach((n,k)=>{n.show=at+k*30;n.sums.push({at:n.show,v:n.from.length?n.own:n.result})});at+=list.length?list.length*30+380*q:60};
  const meet=home=>{
    let sum=home.own;home.lit=at;
    const group=[],times=plan(home.from.map(k=>all[k].i),home.i);
    const come=home.from.map((k,j)=>{const go={...times[j],at:at+times[j].at,to:home.i,group};all[k].goes.push(go);group.push({n:all[k],go});return {at:go.at+go.ms,v:all[k].result}});
    for(const c of come.sort((a,b)=>a.at-b.at)){sum+=c.v;const last=home.sums.at(-1);if(last&&c.at-last.at<1)last.v=sum;else home.sums.push({at:c.at,v:sum})} // together: one new number
    const full=home.sums.at(-1).at;home.steps=home.parts.map((_,j)=>full+(140+j*130)*q);return home.steps.length?home.steps.at(-1)+230*q:full+120*q;
  };
  for(let w=Math.max(0,...trees.map(n=>n.wave));w>0;w--){
    const homes=trees.filter(n=>n.wave===w-1&&n.from.length);
    pop([...trees.filter(n=>n.wave===w&&!n.from.length),...homes.filter(n=>n.own>0)]);
    const done=Math.max(...homes.map(meet));for(const h of homes)h.done=done;at=done+300*q;
  }
  pop(first.filter(n=>!n.from.length));
  let end=first.length===1?first[0]:null;const alone=first.length>1&&planted<0;
  if(first.length>1&&!alone){end={i:planted,own:0,mult:1,parts:[],from:first.map(n=>all.indexOf(n)),sums:[],goes:[]};end.done=meet(end);end.result=first.reduce((s,n)=>s+n.result,0);trees.push(end);at=end.done}
  const fly=at+(end?450:150),land=fly+330;let last=land;
  if(alone)first.forEach((n,k)=>{n.pay=fly+k*190;last=n.pay+330});
  return {trees,end,time:{woken,fly,land:last,falls:last+120,leave:last+1100,end:last+1400,boom:end?end.done??end.show:last}};
}
