// When each part of an event's feedback happens. No drawing: every beat has a start and a length in ms,
// so the page draws it from time alone. The names are Motion Canvas's: chain, all, stagger (its sequence), wait.
export const beat=(ms,kind,more={})=>({ms,beats:[{at:0,ms,kind,...more}]});
export const wait=ms=>({ms,beats:[]});
const from=(t,part)=>part.beats.map(b=>({...b,at:b.at+t}));
export const chain=(...parts)=>parts.reduce((done,p)=>({ms:done.ms+p.ms,beats:[...done.beats,...from(done.ms,p)]}),wait(0));
export const all=(...parts)=>({ms:Math.max(0,...parts.map(p=>p.ms)),beats:parts.flatMap(p=>p.beats)});
export const stagger=(gap,...parts)=>all(...parts.map((p,k)=>chain(wait(k*gap),p)));

// on = the simulator's name for the event. sign = the same "when" sign the card shows.
export const EVENTS={
  planted:{label:'Planted',on:'neighbor planted',color:'#abd16e'},
  woken:{label:'Woken',on:'activate',color:'#8fe9ff'},
  death:{label:'Death',on:'death',color:'#ffffff'},
  cleared:{label:'Cleared',on:'remove',color:'#e0a458'},
  birth:{label:'Birth',on:'birth',color:'#ff8fa8'}
};
// How long the thing itself takes: a card lands, a tree acts, a tree crumbles, a stump sinks, a seed is made.
const CAUSE={planted:420,woken:420,death:700,cleared:440,birth:900};

// listeners = [{i,points}]. Cause, then the sign at the source, then it flies, then the listener reacts.
export function newScript(key,scene,listeners){
  const ms=CAUSE[key],shout=Math.round(ms*.6),go=Math.max(ms,shout+260);
  const told=listeners.length?stagger(110,...listeners.map(l=>chain(
    beat(340,'travel',{to:l.i}),
    all(beat(460,'react',{i:l.i}),l.points?chain(wait(160),beat(620,'points',{i:l.i,n:l.points})):wait(0))
  ))):beat(420,'fade');
  return all(beat(ms,'cause'),chain(wait(shout),beat(380,'shout')),chain(wait(go),told));
}
// The pixel page today (read in breach.js): a tree that hears anything lights before the cause is shown,
// except for planting, where the card lands first. A woken tree and a tree that heard a death look the same.
export function nowScript(key,scene,listeners){
  const ms=CAUSE[key],stirs=listeners.map(l=>beat(300,'stir',{i:l.i,woken:key!=='planted'}));
  if(key==='planted')return all(beat(ms,'cause'),chain(wait(180),all(...stirs)));
  if(key==='woken')return all(beat(ms,'cause'),chain(wait(230),all(...stirs)));
  return all(all(...stirs),chain(wait(230),beat(ms,'cause')));
}

// ---------- sets and chains ----------
// A moment is one piece of news: {key, from, to:[{i,points}], ...}. A chain is a list of waves of moments.
export const SETS=[
  {key:'loud',name:'Loud',line:'Big sign, flight, dim. Signs stay.'},
  {key:'spark',name:'Spark',line:'Follow one light along the ground.'},
  {key:'floor',name:'Floor',line:'Ground lights up. One small sign at the start.'},
  {key:'bubble',name:'Bubble',line:'Only the listener speaks.'},
  {key:'track',name:'Track',line:'Quiet board. One strip tells the order.'}
];
// The light sets tell a whole chain within this many ms.
export const BUDGET=6000;
// More listeners than this at once share one bubble with a count.
const GROUP=3;
// Every beat of a moment carries which moment (m) and which wave (w) it belongs to.
const tag=(part,m,w)=>({ms:part.ms,beats:part.beats.map(b=>({...b,m,w}))});

// The cause, then one short gesture. All listeners of one moment move together.
function light(set,m){
  const ms=CAUSE[m.key],cause=beat(ms,'cause');
  if(!m.to.length)return cause;
  const each=f=>all(...m.to.map(f)),hop=(l,lean=false)=>beat(320,'hop',{i:l.i,lean}),pad=(l,len)=>beat(len,'pad',{i:l.i});
  const news={
    spark:()=>all(beat(560,'sign',{on:'source'}),each(l=>chain(beat(300,'spark',{to:l.i}),all(hop(l),pad(l,520))))),
    floor:()=>all(beat(420,'pad',{on:'source'}),beat(840,'sign',{on:'floor'}),chain(wait(240),each(l=>all(hop(l),pad(l,600))))),
    bubble:()=>all(m.to.length>GROUP?beat(700,'sign',{on:'group',group:m.to.length}):each(l=>beat(700,'sign',{i:l.i})),each(l=>all(hop(l,true),pad(l,700)))),
    track:()=>all(beat(620,'step',{count:m.to.length}),each(l=>all(hop(l),pad(l,620))))
  }[set]();
  return all(cause,chain(wait(Math.round(ms*.75)),news));
}
// What is left to read after a single event, until the next press.
const stays=(set,b)=>set==='bubble'?b.kind==='sign':set==='floor'?b.kind==='sign'||b.kind==='pad'&&b.i!==undefined:set==='spark'&&b.kind==='pad';

function lightChain(set,waves){
  let t=0,m=0,end=0;const beats=[];
  for(const [w,wave] of waves.entries()){
    const part=all(...wave.map(x=>tag(light(set,x),m++,w)));
    beats.push(...from(t,part));end=Math.max(end,t+part.ms);
    // The next wave starts as this one's last listener reacts: a reaction is the next cause.
    const hops=part.beats.filter(b=>b.kind==='hop').map(b=>b.at);
    t+=hops.length?Math.max(...hops)+220:part.ms;
  }
  // Old marks leave when newer news starts.
  const marks=beats.filter(b=>!['cause','hop','step'].includes(b.kind));
  for(const b of marks){const next=Math.min(...marks.filter(x=>x.w>b.w).map(x=>x.at));b.ms=Math.min(b.ms,next-b.at)}
  if(waves.length===1)for(const b of beats)if(stays(set,b))b.stay=true;
  const k=Math.min(1,BUDGET/end);
  return {ms:Math.floor(end*k),beats:k<1?beats.map(b=>({...b,at:Math.floor(b.at*k),ms:Math.floor(b.ms*k)})):beats};
}
// Set 1: every wave is told in full, one after another, and each listener keeps its sign.
function loudChain(waves){
  let m=0;
  const {ms,beats}=chain(...waves.map((wave,w)=>all(...wave.map(x=>tag(newScript(x.key,null,x.to),m++,w)))));
  return {ms,beats:beats.map(b=>b.kind==='react'||b.kind==='points'?{...b,stay:true}:b)};
}
// The game now, read in breach.js: every wave of trees lights first. Only then are stumps cleared, children born, trees dead.
function nowChain(waves){
  const list=waves.flatMap((wave,w)=>wave.map(x=>({x,w}))).map((o,m)=>({...o,m}));
  const beats=list.flatMap(({x,w,m})=>x.to.map(l=>({at:180+w*290,ms:300,kind:'stir',i:l.i,woken:x.key!=='planted',m,w})));
  let t=Math.max(0,...beats.map(b=>b.at))+230,end=t;
  for(const {x,w,m} of list)if(x.key==='planted')beats.push({at:0,ms:CAUSE.planted,kind:'cause',m,w});
  for(const key of ['cleared','birth','death'])for(const {x,w,m} of list)if(x.key===key){beats.push({at:t,ms:CAUSE[key],kind:'cause',m,w});end=t+CAUSE[key];t+=260}
  return {ms:end,beats};
}
export function perform(set,waves){
  if(set==='loud')return loudChain(waves);
  if(set!=='now')return lightChain(set,waves);
  if(waves.length>1)return nowChain(waves);
  const [[x]]=waves,{ms,beats}=tag(nowScript(x.key,null,x.to),0,0);
  return {ms,beats};
}
// The most signs and flying things over the trees at any moment. The strip counts as one.
export function peak({beats}){
  const over=['shout','travel','react','sign','spark'];
  return Math.max(0,...beats.map(b=>b.at+1).map(t=>
    beats.filter(b=>over.includes(b.kind)&&t>=b.at&&(b.stay||t<b.at+b.ms)).length+(beats.some(b=>b.kind==='step'&&t>=b.at)?1:0)));
}
