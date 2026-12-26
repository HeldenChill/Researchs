import {EVENTS} from './event-beats.js';
// Turns one step from forest.js into beats a player can follow. No drawing here, and only birthClock() knows times.
//   wake  {cells}                       trees that are woken together
//   pay   {s,cells:[{i,n}],add,sum}     one kind of tree pays, sum = shown so far. into = the tree that collects, or none
//   times {i,sum,parts,own,result}      the collecting tree multiplies, piece by piece
//   close {i,sum}                       the same without a multiplier
//   total {add}                         what the step earned
//   death {how,cells,by,add}            kill or toll: one tree and its cause. age: all of them together
// board = the board before the step. Shown numbers are cut from the running sum, so they always add up.
export function story({fires,gained,deaths},board){
  const beats=[],kind=i=>board[i].s,waves=Math.max(0,...fires.map(f=>f.wave+1));
  for(let w=0;w<waves;w++)beats.push({type:'wake',wave:w,cells:fires.filter(f=>f.wave===w).map(f=>f.i)});
  // pays: [{i,v}] in board order. One beat for each kind.
  const count=(pays,into)=>{
    let sum=0;const groups=new Map();
    for(const p of pays)if(p.v>0)groups.set(kind(p.i),[...(groups.get(kind(p.i))||[]),p]);
    for(const [s,list] of groups){
      const first=Math.round(sum),cells=list.map(({i,v})=>{const was=Math.round(sum);sum+=v;return {i,n:Math.round(sum)-was}});
      beats.push({type:'pay',s,cells,add:Math.round(sum)-first,sum:Math.round(sum),into});
    }
    return sum;
  };
  // Trees that woke paying trees collect first, the farthest wave first.
  const paidBy=f=>fires.filter(c=>c.by.includes(fires.indexOf(f))).map(c=>({i:c.i,v:c.value/c.by.length}));
  const collected=new Set();
  for(const f of [...fires].reverse()){
    const pays=paidBy(f);if(!pays.some(p=>p.v>0))continue;
    const sum=count([{i:f.i,v:f.base},...pays],f.i);collected.add(f);
    beats.push(f.parts.length?{type:'times',i:f.i,sum:Math.round(sum),parts:f.parts,own:f.own,result:Math.round(sum*f.own)}:{type:'close',i:f.i,sum:Math.round(sum)});
  }
  const roots=fires.filter(f=>!f.by.length&&f.value>0);
  if(roots.length>1||roots.some(f=>!collected.has(f)))count(roots.map(f=>({i:f.i,v:f.value})));
  if(gained>0)beats.push({type:'total',add:Math.round(gained)});
  for(const d of deaths)if(d.how!=='age')beats.push({type:'death',how:d.how,cells:[d.i],by:d.by,add:Math.round(d.add)});
  const old=deaths.filter(d=>d.how==='age');if(old.length)beats.push({type:'death',how:'age',cells:old.map(d=>d.i),by:[],add:0});
  return beats;
}

// Who heard what in one wave, as moments for event-beats.js: {key, from: cells, to: [{i}]}. The same news from the same place is one moment.
// A tree woken by several trees answers once. Its other callers only send their light: echo.
export function heardIn(fires,wave){
  const list=new Map(),add=(key,from,l)=>{const id=key+from.join(),m=list.get(id)??list.set(id,{key,from,to:[]}).get(id);if(!m.to.some(x=>x.i===l.i))m.to.push(l)};
  for(const f of fires)if(f.wave===wave&&f.source.length)add(KEYS[f.on],f.source,{i:f.i});
  for(const f of fires)if(f.wave===wave&&f.on==='activate')for(const j of new Set(f.by.map(k=>fires[k].i)))if(j!==f.source[0]&&j!==f.i)add('woken',[j],{i:f.i,echo:true});
  return [...list.values()];
}
const KEYS=Object.fromEntries(Object.entries(EVENTS).map(([key,e])=>[e.on,key]));

// The births of a year on a clock. A group is told together: births that trees force, then trees side by side, step by step.
// land = how long one birth is shown, gap = the time between two births of a group. Two seconds at most for all: births move closer, and with several groups each is shown faster.
export function birthClock(steps){
  const groups=steps.flatMap(s=>[b=>b.forced&&!b.free,b=>b.free,b=>!b.forced].map(f=>s.births.filter(f).length)).filter(Boolean),n=groups.reduce((a,b)=>a+b,0);
  const m=groups.length,land=Math.min(900,(2000-Math.min(600,(n-m)*360))/m),gap=Math.min(360,(2000-m*land)/Math.max(1,n-m));
  return {groups,land,gap};
}

// The same score as things that move, for the looks without words. Waves run backwards: the farthest trees first.
//   from       = the counted pieces {i,n}, n = points    absorbed = what woken trees handed over
//   parts      = what makes the sum bigger, one after another, now = the points after it
//   to         = the trees it hands its points to, in equal shares. Nobody: it pays into the score.
export function flow({fires},board){
  const cell=f=>{
    const me=fires.indexOf(f),absorbed=fires.filter(c=>c.by.includes(me)).reduce((a,c)=>a+c.value/c.by.length,0),sum=f.base+absorbed,m=f.by.length;let times=1;
    const parts=[...f.parts,...(m>1?[{name:'wake',from:fires[f.by[0]].i,add:f.own*(m-1)}]:[])].map(p=>({...p,now:sum*(times+=p.add)}));
    return {i:f.i,s:board[f.i].s,wave:f.wave,from:f.from,absorbed,sum,parts,own:times,value:f.value,to:f.by.map(k=>fires[k].i)};
  };
  const cells=fires.filter(f=>f.value>0).map(cell).sort((a,b)=>b.wave-a.wave);
  return {waves:[...new Set(cells.map(c=>c.wave))].map(w=>cells.filter(c=>c.wave===w)),roots:cells.filter(c=>!c.to.length)};
}
