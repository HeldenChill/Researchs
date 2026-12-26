// The five score styles, drawn from time alone. The study page and the game page both use this.
// score-tell.js says what is told and when. Everything is placed from the middle of the board: x 0 is the middle.
import {tell,timing,merging,wayBack,PLANS,TREAD,FLY,NEXT} from './score-tell.js';
import {comet,ring} from './spark-art.js';
import {digits,sizeOf} from './score-digits.js';
import {canvas,clusterOf,topOf,litter,OUT} from './pixel-trees.js';
import {icon} from './icons.js';
import {mini} from './cards.js';
import {ribbon,burst,arc,between,clamp,easeInQuad,easeOutCubic,easeInOutCubic} from './pixel-fx.js';

export const LOOKS=['Receipt','Two boxes','One number','Chain map','Merging'],MERGE=4,RW=118; // RW = how wide the receipt is
export const MINT='#90ffed',GOLD='#ffd23e',FIRE='#ffad4d',PANEL='#11161b';
export const alpha=a=>Math.round(clamp(a)*255).toString(16).padStart(2,'0');
// g, middle(cell), N cells in a row. set = {look, way, thick, style, feed}, it may change between two tellings. way = -1: points come home the way the news of the event set feed went out.
// goal() = the place of the score. receiptAt(), boxesAt(), mapAt() = where the panels stand. keep = moves a number to where it can be read. turn = where a tree stands in its cell on a turned board.
export function scoreArt({g,middle,N,goal,receiptAt,boxesAt,mapAt,mapWide=()=>1e4,keep=(x,y)=>[x,y],turn=(x,y)=>[x,y]},set){
let run=null; // the telling that is drawn now
// The ways a number travels in the merging look, and how long it takes.
const apart=(a,b)=>Math.hypot(middle(a)[0]-middle(b)[0],middle(a)[1]-middle(b)[1]),creep=(a,b)=>240+.9*apart(a,b);
const WAYS=[{name:'Grow first',root:'wood',net:true,early:true,sized:true,ms:creep},{name:'Thick roots',root:'wood',ms:creep},{name:'Root net',root:'wood',net:true,ms:creep},{name:'Glowing roots',root:'glow',net:true,ms:creep},{name:'Vines',root:'vine',net:true,ms:creep},
  {name:'Hop',ms:(a,b)=>30+140*(hops(a,b).length-1)},{name:'Leaves',ms:()=>460},{name:'Comet',ms:()=>300},{name:'Clean',ms:()=>280},
  {name:'Grow first, vines',root:'vine',net:true,early:true,sized:true,ms:creep}];
// The ways that answer an event set. ride() draws one number on its way, together() all that go to one tree. A set without its own way takes the roots.
const SAME=Object.fromEntries(Object.entries({icon:{ride:spark},carry:{ride:carry},trail:{ride:eat,crumbs:true},steps:{ride:tread,tiles:true},split:{together:split},ripple:{together:sweep,ring:true},queue:{ride:spark,notes:true}}).map(([k,w])=>[k,{...w,name:k,plan:PLANS[k]}]));
const wayNow=()=>WAYS[set.way]??SAME[set.feed]??WAYS[0];
// What a number showed over time. at = when it changed.
const seen=(list,t)=>{let k=-1;while(k+1<list.length&&list[k+1].at<=t)k++;return k<0?null:{v:list[k].v,was:list[k-1]?.v,ms:t-list[k].at}};
const mark=m=>'×'+Math.round(m*100)/100;
// The order in which the single number visits the trees of a stage: the nearest next, home at the end.
function visit(stage,row,from){
  const cells=stage.rows.flatMap((r,k)=>r.own||row[k].there?[]:r.cells),path=[];let at=from;
  if(at<0){const home=stage.hub<0?0:stage.hub;cells.sort((a,b)=>Math.hypot(...far(b.i,home))-Math.hypot(...far(a.i,home)))}
  while(cells.length){let best=0;if(at>=0)cells.forEach((c,k)=>{if(Math.hypot(...far(c.i,at))<Math.hypot(...far(cells[best].i,at)))best=k});const [c]=cells.splice(best,1);path.push(c);at=c.i}
  return path;
}
const far=(a,b)=>{const [x,y]=middle(a),[u,v]=middle(b);return [x-u,2*(y-v)]};
// The cells a number touches on its way, at most three jumps.
function hops(a,b){const dx=b%N-a%N,dy=Math.floor(b/N)-Math.floor(a/N),n=Math.min(3,Math.max(1,Math.abs(dx),Math.abs(dy)));return [...Array(n+1).keys()].map(k=>Math.round(Math.floor(a/N)+dy*k/n)*N+Math.round(a%N+dx*k/n))}
// When the score changes: once, or with every chain that pays by itself.
function payIns(merge,m,time){
  let sum=0;const alone=merge?merge.trees.filter(n=>n.pay):[];
  return alone.length?alone.map(n=>({at:n.pay+330,v:sum+=n.result})):[{at:time.land,v:m.gained}];
}
// One step, ready to be drawn: when everything happens, what strikes a tile, what sounds, which multiplier comes from where, and when the score changes.
// m = {before, fires, planted, gained, waves}. wakes(wave) = when a wave is seen to wake, grows(wave) = when the roots to it start.
// laid(a, b) = when the news from a to b had dropped its last crumb, if it left any.
function build(m,{wakes=w=>330+w*190,grows=w=>Math.max(230,330+(w-1)*190),laid=()=>undefined}={}){
  const way=wayNow(),merge=set.look===MERGE?merging(m.fires,m.waves,m.planted,way.plan??((cells,home)=>cells.map((c,j)=>({at:j*60,ms:way.ms(c,home)})))):null,stages=merge?[]:tell(m.fires,m.before),time=merge?merge.time:timing(stages,m.waves,set.look===2),c={m,time,merge,way,wakes,grows,laid,cues:[],hits:[],whys:[]};
  const cue=(at,kind,rank)=>c.cues.push({at,kind,rank:Math.min(12,rank)}),hit=(i,at,force,color)=>c.hits.push({i,at,force,color});let rank=0;
  c.stages=stages.map((s,k)=>{
    const t=time.stages[k];s.parts.forEach((p,n)=>c.whys.push({at:t.parts[n],p}));const rows=s.rows.map((r,n)=>({...r,at:t.rows[n],there:k>0&&r.carried===k-1})),used=stages.findIndex(x=>x.rows.some(r=>r.carried===k)),out={...s,from:t.from,done:t.done,parts0:t.parts,rows,used:used<0?time.fly:time.stages[used].from};
    let sum=0;out.sums=[];
    if(set.look===2){
      const first=rows.find(r=>r.there);out.path=[];if(first){sum=first.v;out.sums.push({at:t.from,v:sum});out.path.push({at:t.from,i:first.cells[0].i})}
      const list=visit(s,rows,first?first.cells[0].i:-1),own=rows.find(r=>r.own),begin=first?t.from+60:t.from,home=s.parts[0]?t.parts[0]:t.done,step=(home-begin)/(list.length+(s.hub<0?0:1));
      list.forEach((x,n)=>{const at=begin+(n+(first?1:.4))*step;sum+=x.v;out.sums.push({at,v:sum,add:x.v});out.path.push({at,i:x.i});hit(x.i,at,1,MINT);cue(at,'score',rank++)});
      if(s.hub>=0){const at=home-30;out.path.push({at,i:s.hub});if(own){sum+=own.v;out.sums.push({at,v:sum,add:own.v});cue(at,'score',rank++)}}
    }else{
      if(!rows[0].there)out.sums.push({at:t.from,v:0});
      for(const r of rows){
        if(r.there){sum+=r.v;out.sums.push({at:r.at,v:sum});continue}
        r.adds=[{at:r.at+FLY,v:0}];let part=0;
        r.cells.forEach((x,n)=>{const at=r.at+n*NEXT;sum+=x.v;part+=x.v;hit(x.i,at,1,MINT);out.sums.push({at:at+FLY,v:sum});r.adds.push({at:at+FLY,v:part})});
        r.adds.at(-1).v=r.add;cue(r.at+FLY,'score',rank++);
      }
    }
    let mult=1;out.mults=[{at:t.from,v:'×1'}];s.parts.forEach((p,n)=>{mult+=p.add;out.mults.push({at:t.parts[n]+(set.look===2?0:FLY*.6),v:mark(mult)});cue(t.parts[n]+100,'attach',0)});
    if(s.hub>=0)hit(s.hub,t.done,1.5,GOLD);cue(t.done,k===stages.length-1?'final':'boost',rank);
    return out;
  });
  if(merge)for(const n of merge.trees){
    if(way.name==='Hop')for(const go of n.goes){const p=hops(n.i,go.to);p.slice(1,-1).forEach((i,k)=>hit(i,go.at+go.ms*(k+1)/(p.length-1),.6,'#fffdf2'))}
    if(n.show){hit(n.i,n.show,.9,MINT);cue(n.show,'score',rank++)}
    n.steps?.forEach((at,k)=>c.whys.push({at,p:n.parts[k]}));
    if(n.done){for(const s of n.sums)if(s.at>n.lit){hit(n.i,s.at,.6,MINT);if(way.notes)cue(s.at,'score',rank++);else cue(s.at,'attach',0)}hit(n.i,n.done,1.5,'#fffdf2');cue(n.done,n===merge.end?'final':'boost',8-Math.min(6,n.wave??0))}
  }
  c.pays=payIns(merge,m,time);if(!merge)c.nodes=mapOf(c);return c;
}
const now=t=>run.stages.filter(s=>t>=s.from).at(-1);
const put=(shown,...a)=>shown&&digits(g,set.style,shown,...a); // exactly here
const say=(shown,x,y,z,tone,side=0)=>{if(shown)digits(g,set.style,shown,...keep(x,y,z,sizeOf(shown.v,set.style,z),side),z,tone,side)};
const above=i=>{const [x,y]=middle(i);return [x,y-22]};
// Points on their way: from every tree of a row to a place.
function send(t,row,to,color=MINT){row.cells.forEach((c,n)=>{const u=(t-row.at-n*NEXT)/FLY;if(u>0&&u<1)ribbon(g,above(c.i),to,easeInOutCubic(u),10,color)})}
// Where a multiplier comes from: the dirt under the tree, or the tree that boosts it.
function sendParts(t,s,to){s.parts.forEach((p,n)=>{const u=(t-s.parts0[n])/(FLY*.6);if(u>0&&u<1)ribbon(g,above(p.from),to,u,8,FIRE)})}
const box=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const panel=(x,y,w,h,line='#5c6a72')=>{box(OUT,x-2,y-1,w+4,h+2);box(OUT,x-1,y-2,w+2,h+4);box(line,x-1,y,w+2,h);box(line,x,y-1,w,h+2);box(PANEL,x,y,w,h)};
// The top half of the small tree of a kind, for a row.
const face=(s,x,y,h=LINE-3)=>{const m=mini(s),from=Math.min(topOf(m),28-h);g.drawImage(m,0,from,26,h,Math.round(x),Math.round(y)+1,26,h)};

// ---------- look 1: receipt ----------
const LINE=19;
function receipt(t){
  const s=now(t);if(!s)return;
  const {time}=run,k=run.stages.indexOf(s),slide=k?0:1-easeOutCubic(clamp((t-s.from)/200)),off=Math.round(150*(slide+easeInQuad(clamp((t-time.leave)/250))));if(off>=150)return;
  const [rx,y]=receiptAt(),x=rx+off,rows=s.rows.filter(r=>t>=r.at),grown=rows.reduce((n,r)=>n+easeOutCubic(clamp((t-r.at)/120)),0)*LINE;
  const m=s.mult===1?0:clamp((t-(s.parts0[0]??s.done)+60)/120)*(LINE+3),d=clamp((t-s.done+90)/120)*32;
  panel(x,y,RW,grown+m+d+8);
  rows.forEach((r,n)=>{
    const ry=y+4+n*LINE,fresh=t-r.at-r.cells.length*NEXT<FLY+120&&!r.there;
    if(fresh)box('#1f3a3c',x+2,ry,RW-4,LINE-1);
    face(r.s,x+4,ry);if(n)box('#26313a',x+6,ry-1,RW-12,1);if(r.cells.length>1)say({v:'×'+r.cells.length},x+33,ry+9,1,'plain',-1);
    say(r.there?{v:r.v,ms:t-r.at}:seen(r.adds,t),x+RW-7,ry+9,2,r.carried>=0?'total':'gain',1);
    if(!r.there)send(t,r,[x+8,ry+9]);
  });
  const my=y+grown+6;
  if(m>LINE){box('#5c6a72',x+6,my-1,RW-12,1);face(s.hub<0?0:run.m.before[s.hub].s,x+4,my+2);say(seen(s.mults,t),x+RW-7,my+12,2,'boost',1);sendParts(t,s,[x+40,my+12])}
  if(t>=s.done){box(GOLD,x+6,my+m-1,RW-12,2);if(t<time.fly)say({v:s.result,ms:t-s.done},x+RW-7,my+m+17,3,'total',1);if(s===run.stages.at(-1))burst(g,[x+RW/2,my+m+16],(t-s.done)/420,1.5)}
  run.from=[x+RW/2,my+m+17];
}

// ---------- look 2: two boxes ----------
function boxes(t){
  const s=now(t);if(!s||t>=run.time.fly)return;
  const last=s===run.stages.at(-1),join=easeInQuad(clamp((t-s.done+110)/110)),come=run.stages[0]===s?easeOutCubic(clamp((t-s.from)/160)):1,high=boxesAt(),y=Math.round(high-40*(1-come)),bump=clamp(1-(t-(s.sums.filter(x=>x.at<=t).at(-1)?.at??-1e3))/150);
  run.from=[0,high];
  if(t<s.done){
    const lx=-68+40*join,rx=48-24*join,alone=s.mult===1;
    panel(lx-46,y-13-bump*2,92,26,MINT);say(seen(s.sums,t),lx,y,2,'gain');
    if(!alone){say({v:'×'},-4,y,2,'plain');panel(rx-32,y-13,64,26,FIRE);const m=seen(s.mults,t);say(m&&{...m,v:m.v.slice(1),was:m.was?.slice(1)},rx,y,2,'boost')}
    for(const r of s.rows)if(!r.there)send(t,r,[lx,y+14]);sendParts(t,s,[rx,y+14]);
  }else{burst(g,[0,high+2],(t-s.done)/420,last?2:1.1);say({v:s.result,ms:t-s.done},0,high+2,last?4:3,'total')}
}

// ---------- look 3: one number ----------
function single(t){
  const pops=[];
  for(const s of run.stages){
    if(t<s.from||t>=s.used||t>=run.time.fly)continue;
    const p=s.path,k=p.findLastIndex(x=>t>=x.at),a=p[Math.max(0,k)],b=p[k+1],high=i=>{const [x,y]=middle(i);return [x,y-46]};
    // The way it came stays as a line on the ground.
    for(let n=1;n<=k+1&&n<p.length;n++){const u=n<=k?1:clamp((t-p[n-1].at)/(p[n].at-p[n-1].at)),[x,y]=middle(p[n-1].i),[q,r]=middle(p[n].i),d=Math.hypot(q-x,r-y);for(let j=0;j<d*easeInOutCubic(u);j+=5)box(GOLD+'b0',x+(q-x)*j/d-1,y+(r-y)*j/d+2,2,2)}
    if(k<0&&b)continue;
    const at=b?arc(high(a.i),high(b.i),easeInOutCubic(clamp((t-a.at)/(b.at-a.at))),6):high(s.hub<0?a.i:s.hub);
    const last=s===run.stages.at(-1),done=t>=s.done;run.from=at;
    if(done){burst(g,at,(t-s.done)/420,last?2:1);say({v:s.result,ms:t-s.done},...at,last?4:t>s.done+500?2:3,'total');continue}
    for(const x of s.sums)if(x.add&&t>=x.at&&t<x.at+420){const q=p.find(z=>z.at===x.at),[u,v]=middle(q.i);pops.push([x.add,u,v+2-10*easeOutCubic((t-x.at)/420)])}
    const sum=seen(s.sums,t);say(sum,...at,2,'gain');
    if(t>=s.parts0[0]){const m=seen(s.mults,t),drop=Math.round(10*(1-easeInQuad(clamp(m.ms/90)))+16*easeInQuad(between(t,s.done-90,s.done))),w=sizeOf(sum.v,set.style,2)/2;say(m,at[0]+w+6-drop,at[1],2,'boost',-1);sendParts(t,s,[at[0]+w+16,at[1]])}
  }
  for(const [v,x,y] of pops)say({v:'+'+Math.round(v)},x,y,1,'gain');
}

// ---------- look 4: chain map ----------
// The trees that matter, from the card to the farthest one. A tree that collects stands last in its step, its helpers before it.
function mapOf(c){
  const list=[{wave:-1,s:c.m.planted<0?-1:c.m.before[c.m.planted].s,home:true}];
  c.stages.forEach((s,k)=>{if(s.hub>=0)list.push({wave:s.wave,s:c.m.before[s.hub].s,stage:k});for(const r of s.rows)if(!r.own&&r.carried<0)list.push({wave:s.wave+1,s:r.s,row:r,to:k})});
  list.sort((a,b)=>a.wave-b.wave||(a.stage!==undefined)-(b.stage!==undefined));
  const step=Math.min(58,Math.floor(440/list.length),Math.floor((mapWide()-46)/Math.max(1,list.length-1)));list.forEach((n,k)=>{n.x=-160+step*k;n.k=k});return list;
}
// One size of digits for the whole map: small ones when many trees stand close.
function map(t){
  const {time,nodes,stages}=run,z=nodes.length>7?1:2,off=-Math.round(70*easeInQuad(clamp((t-time.leave)/250)));if(off<=-70)return;
  const spot=k=>k<0||stages[k].hub<0?nodes[0]:nodes.find(n=>n.stage===k),shown=nodes.filter(n=>t>=run.wakes(Math.max(0,n.wave))-(n.wave<0?330:0)),last=shown.at(-1);if(!last)return;g.save();g.translate(...mapAt());
  panel(-182,4+off,last.x+182+24,56);
  if(shown.length>1)box('#5c6a72',nodes[0].x,34+off,last.x-nodes[0].x,2);
  // Light on the line: from a row home to the tree that collects, and from a result on to the next tree.
  const light=(a,b,u,color)=>{if(u<=0||u>=1)return;const x=a+(b-a)*easeInOutCubic(u);box(color+'90',Math.min(x,a),34+off,Math.abs(x-a),2);box(OUT,x-4,31+off,8,8);box(color,x-3,32+off,6,6)};
  for(const n of shown){
    const s=stages[n.stage],busy=s?now(t)===s&&t<time.fly:n.row&&t>=n.row.at&&t<n.row.at+300,paid=n.row?t>=n.row.at:s?t>=s.from:false,hop=n.row?Math.round(-6*Math.sin(Math.PI*clamp((t-n.row.at)/260))):s?Math.round(-7*Math.sin(Math.PI*clamp((t-s.done)/260))):0;
    if(busy)box(s?'#4a3a14':'#1f3a3c',n.x-20,5+off,40,54);
    g.globalAlpha=paid||n.home?1:.55;if(n.s>=0)g.drawImage(mini(n.s),n.x-13,6+off+hop);else icon(g,'points',n.x,22+off);g.globalAlpha=1;
    box(paid?GOLD:'#5c6a72',n.x-2,33+off,4,4);
    if(n.row){if(t>=n.row.at)put({v:n.row.add,ms:t-n.row.at},n.x,48+off,z,'gain');if(n.row.cells.length>1)put({v:'×'+n.row.cells.length},n.x+19,12+off,1,'plain',1)}
    else if(s&&t>=s.from){if(t<s.done&&t>=s.parts0[0])put(seen(s.mults,t),n.x,16+off,2,'boost');const v=t>=s.done?{v:s.result,ms:t-s.done}:seen(s.sums,t);if(v?.v>0)put(v,n.x-(z<2&&t>=s.done&&s===stages.at(-1)?8:0),48+off,t>=s.done&&s===stages.at(-1)?2:z,t>=s.done?'total':'gain')}
    else if(n.home&&stages.at(-1).hub<0){const v=seen(stages.at(-1).sums,t);if(v?.v>0)put(v,n.x,48+off,2,t>=stages.at(-1).done?'total':'gain')}
  }
  stages.forEach((s,k)=>{
    for(const n of nodes)if(n.to===k)light(n.x,spot(k).x,(t-n.row.at)/FLY,MINT);
    const next=stages.findIndex(x=>x.rows.some(r=>r.carried===k));light(spot(k).x,next<0?nodes[0].x:spot(next).x,(t-s.done-30)/200,GOLD);
  });
  g.restore();const [mx,my]=mapAt();stages.forEach((s,k)=>sendParts(t,s,[spot(k).x+mx,20+off+my]));run.from=[nodes[0].x+20+mx,34+my];
}

// ---------- look 5: merging numbers ----------
// All ways to one tree as one net: next.get(cell) is the next cell. Near trees first, a farther one joins where that is shorter.
function netOf(home){
  const next=new Map(),deep=new Map([[home,0]]),apart=(a,b)=>Math.max(Math.abs(a%N-b%N),Math.abs(Math.floor(a/N)-Math.floor(b/N))),from=run.merge.trees.filter(n=>n.goes.some(g=>g.to===home)).map(n=>n.i);
  for(const i of from.sort((a,b)=>apart(a,home)-apart(b,home)||a-b)){
    if(deep.has(i))continue;const cost=c=>apart(i,c)+.45*deep.get(c),goal=[...deep.keys()].sort((a,b)=>cost(a)-cost(b))[0],way=[i];
    while(!deep.has(way.at(-1))){const c=way.at(-1);way.push(c+Math.sign(goal%N-c%N)+Math.sign(Math.floor(goal/N)-Math.floor(c/N))*N)}
    for(let k=way.length-2;k>=0;k--){next.set(way[k],way[k+1]);deep.set(way[k],deep.get(way[k+1])+1)}
  }
  return next;
}
// The way from a tree to the one that woke it, as points on the ground, 2 pixels apart. net = along the net of all ways to that tree.
function strand(a,b,net){
  const at=[a];if(net){const next=(run.nets??=new Map()).get(b)??run.nets.set(b,netOf(b)).get(b);for(let c=a;c!==b;)at.push(c=next.get(c))}else at.push(b);
  let p=[];at.slice(1).forEach((c,k)=>{const [x,y]=middle(at[k]),[u,v]=middle(c),n=Math.ceil(Math.hypot(u-x,v-y)/2);for(let j=0;j<n;j++)p.push([x+(u-x)*j/n,y+(v-y)*j/n])});p.push(middle(b));
  const last=p.length-1;
  if(net){const raw=p;p=raw.map((_,k)=>{const r=Math.min(9,k,last-k),part=raw.slice(k-r,k+r+1);return [0,1].map(i=>part.reduce((s,q)=>s+q[i],0)/part.length)});return p.map(([x,y])=>[x+Math.sin(y*.23)*2,y+4+Math.sin(x*.19)*2.5])}
  const [x,y]=p[0],[u,v]=p[last],d=Math.hypot(u-x,v-y)||1;
  return p.map(([q,r],k)=>{const w=Math.sin(k/last*Math.PI)*(Math.sin(k*.13+a)*4+Math.sin(k*.31+a*2)*1.6);return [q-(v-y)/d*w,r+(u-x)/d*w*.7+4]});
}
// Both ends of a root fork into thin ones, each into a trunk of its tree, so no end lies open. Points: [x, y, place on the way, how far along the fork].
const fork=last=>Math.max(2,Math.min(9,Math.floor(last*.35)));
function forks(p,i,home){
  const last=p.length-1,n=fork(last),k=home?last-n:n,[x,y]=p[k],[q,r]=p[home?k-2:k+2],d=Math.hypot(x-q,y-r)||1,[mx,my]=middle(i),out=[];
  const feet=clusterOf(run.m.before[i]).map(t=>turn(t.x,t.y)).map(([a,b])=>[mx+a,my+b-1]).sort((a,b)=>Math.hypot(a[0]-x,2*(a[1]-y))-Math.hypot(b[0]-x,2*(b[1]-y))).slice(0,3);
  for(const [u,v] of feet){
    const far=Math.hypot(u-x,v-y),bend=Math.min(9,far*.5),cx=x+(x-q)/d*bend,cy=y+(y-r)/d*bend,m=Math.max(3,Math.ceil(far/1.4));
    for(let j=0;j<=m;j++){const s=j/m,z=1-s;out.push([z*z*x+2*z*s*cx+s*s*u,z*z*y+2*z*s*cy+s*s*v,home?k+n*s:k-n*s,s])}
  }
  return out;
}
// Roots lie on the ground under the trees. They reach out from the tree that collects, carry the points home, and go back.
function roots(t){
  const {root,net,early,sized}=run.way,f=sized?(set.thick-1)/6:1,least=1+f,bits=[],side=[],lit=[],blooms=[];
  for(const n of run.merge.trees)for(const go of n.goes){
    const from=early?run.grows(n.wave):n.done??n.show,grown=easeOutCubic(clamp((t-from)/(early?230:260))),back=easeInQuad(clamp((t-go.at-go.ms)/220));if(grown<=0||back>=1)continue;
    const p=go.path??=strand(n.i,go.to,net),last=p.length-1,first=Math.ceil(last*Math.max(1-grown,back)),u=(t-go.at)/go.ms,pos=u>0&&u<1.15?last*easeInOutCubic(clamp(u)):-99;
    const ends=fork(last),most=net?3.4+3.6*f:5,size=k=>Math.max(least,Math.max(least,most-(last-k)/(net?24-15*f:12))*(root==='vine'?.6:1)+(2+2*f)*Math.exp(-(((k-pos)/4)**2)));
    go.ends??=[...forks(p,n.i,false).map(e=>[...e,false]),...forks(p,go.to,true).map(e=>[...e,true])];
    // At the tree that collects a fork is thicker, at the far tree it runs out thin.
    for(const [x,y,k,s,home] of go.ends)if(k>=first){const w=Math.max(1,size(k)*(home?.72-.12*s:.85-.35*s));bits.push([x,y,w,last-k]);if(Math.abs(k-pos)<4)lit.push([x,y,w])}
    for(let k=Math.max(first,ends);k<=last-ends;k++){
      const [x,y]=p[k],left=last-k,w=size(k);bits.push([x,y,w,left]);
      if(Math.abs(k-pos)<5)lit.push([x,y,w]);
      // Side roots, or the leaves of a vine, always at the same distance from the tree.
      const gap=root==='vine'?8:12;if(left>4&&left%gap===3&&k>2){const [q,r]=p[k-2],s=Math.floor(left/gap)%2?1:-1,d=Math.hypot(x-q,y-r)||1,out=Math.min(1,(k-first)/8);if(root==='vine'){side.push([x+s*3*(y-r)/d,y-s*3*(x-q)/d-1,out]);if((pos>=0?k<pos:u>=1)&&left%16<8)blooms.push([x-s*2,y-3,left])}else for(let j=1;j<=5*out;j++)side.push([x-(x-q)/d*j*1.4+s*(y-r)/d*j*1.7,y-(y-r)/d*j*1.4-s*(x-q)/d*j*1.1,j>3?1:2])}
    }
  }
  const dab=(c,x,y,w,h)=>box(c,x-w/2,y-h/2,w,h),tall=w=>Math.max(f<.3?1:2,Math.round(w*.7));
  if(root==='glow'){
    for(const [x,y,w] of bits)dab('#14312f',x,y,w+4,tall(w)+3);for(const [x,y] of side)dab('#14312f',x,y,3,3);
    for(const [x,y,w] of bits)dab('#2b7f76',x,y,w+1,tall(w)+1);for(const [x,y] of side)dab('#2b7f76',x,y,1,1);
    // Light runs toward the tree that collects.
    for(const [x,y,w,left] of bits){const f=Math.sin(left*.45+t*.014);if(f>-.2)dab(f>.75?'#eafffa':f>.3?'#90ffed':'#4fc4b5',x,y,Math.max(1,w-2),Math.max(1,tall(w)-2))}
    for(const [x,y,w] of lit)dab('#fffdf2',x,y,w,tall(w));return;
  }
  const [dark,body,light]=root==='vine'?['#234a2a','#4b8a3d','#9bd25c']:['#4a2e1e','#8a5a34','#c99360'];
  for(const [x,y,w] of bits)dab(OUT,x,y+.5,w+2,tall(w)+(f<.3?2:3));
  if(root==='wood')for(const [x,y,w] of side)dab(OUT,x,y,w+2,w+1);
  if(root==='wood')for(const [x,y,w] of side)dab(body,x,y,w,1);
  for(const [x,y,w] of bits)dab(dark,x,y+1,w,tall(w));for(const [x,y,w] of bits)dab(body,x,y,w,Math.max(1,tall(w)-1));
  for(const [x,y,w,left] of bits)if(left%7<5)dab(light,x-w*.15,y-tall(w)/2+.5,Math.max(1,w*.5),1);
  for(const [x,y,w] of lit)dab(MINT,x,y,Math.max(2,w-2),Math.max(1,tall(w)-2));
  if(root==='vine'){
    for(const [x,y,s] of side)if(s>.3){dab(OUT,x,y,7,4);dab(OUT,x,y,4,6);dab('#6fb544',x,y,5,2);dab('#6fb544',x,y,2,4);dab('#c4ea86',x-1,y-1,2,1)}
    for(const [x,y,left] of blooms){const c=['#f2b3bb','#fffdf2','#ff8fa8'][left%3];dab(OUT,x,y,7,7);dab(c,x,y,5,3);dab(c,x,y,3,5);dab('#ffd23e',x,y,1,1)}
  }
}
// One number on its way from a tree to the next one.
function travel(n,go,at,hub,t){
  const u=(t-go.at)/go.ms,{name,root,net,ride}=run.way;if(u<=0||u>=1)return;if(ride)return ride(n,go,at,hub,u);
  const goal=[middle(go.to)[0],middle(go.to)[1]-44],write=(p,z=hub?2:1)=>say({v:n.result},...p,z,hub?'total':'gain');
  if(name==='Comet'){const p=k=>arc(at,goal,easeInQuad(clamp(k)),8);for(let k=9;k>0;k--){const [x,y]=p(u-k*.035),w=k<4?5:k<7?3:2;box(k<4?'#d9fff6':MINT,x-w/2,y-w/2,w,w)}return write(p(u))}
  if(name==='Leaves'){
    // Leaves in the colour of the tree, more for more points. They gather in front of the next tree.
    const cell=run.m.before[n.i],colors=litter(cell).flat(),many=Math.min(26,8+Math.round(Math.sqrt(n.result)));
    if(u<.16)write([at[0],at[1]-4*u/.16]);
    for(let k=0;k<many;k++){
      const late=.25*k/many,v=clamp((u-.08-late)/(.92-.25));if(v<=0||v>=1)continue;
      const [x,y]=arc([at[0]+(k%7-3)*5,at[1]+(k%3-1)*4],goal,easeInOutCubic(v),7+k%4*3),swing=Math.sin(Math.PI*v)*(k%5-2)*5,px=x+Math.sin(v*9+k)*3,py=y+swing,turn=Math.floor(v*8+k)%2;
      box(OUT,px-3,py-2,turn?5:6,turn?6:5);box(colors[k%colors.length],px-2,py-1,turn?3:4,turn?4:3);
    }
    return;
  }
  if(name==='Hop'){const p=hops(n.i,go.to),k=Math.min(p.length-2,Math.floor(u*(p.length-1))),v=u*(p.length-1)-k,lift=i=>[middle(i)[0],middle(i)[1]-(k===p.length-2&&i===go.to?44:18)],a=k?lift(p[k]):at;return write(arc(a,lift(p[k+1]),v,9))}
  if(root){const p=go.path??=strand(n.i,go.to,net),q=easeInOutCubic(u),[x,y]=p[Math.round((p.length-1)*q)],down=(1-u)**2;return write([x,y-17+(at[1]-middle(n.i)[1]+13)*down])}
  write(arc(at,goal,easeInQuad(u),5));
}
// ---------- the ways that answer an event set ----------
const foot=i=>{const [x,y]=middle(i);return [x,y+4]},line=(p,q,u)=>[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u];
// The road of the news, walked back: u = 0 at the tree with the points, 1 at the tree that woke it.
const back=(n,go)=>u=>arc(foot(go.to),foot(n.i),easeInOutCubic(clamp(1-u)),10);
// A number over a point on the ground. It comes down from over its tree first.
const over=(n,at,[x,y],u)=>[x,y-21+(at[1]-middle(n.i)[1]+17)*(1-u)**2];
const write=(n,hub,p,v=n.result)=>say({v},...p,hub?2:1,hub?'total':'gain');
function spark(n,go,at,hub,u){const p=back(n,go);comet(g,p,u,MINT);write(n,hub,over(n,at,p(u),u))}
// The number runs by itself, then jumps up into the sum. It stops under it, so the sum can be read.
function carry(n,go,at,hub,u){
  const k=clamp(u/.72),p=back(n,go),[x,y]=over(n,at,p(k),k),up=easeOutCubic(between(u,.72,1));
  if(k<1)for(let j=4;j>0;j--){const [a,b]=p(k-j*.09),w=j<3?3:2;box(OUT,a-w/2-1,b-w/2-1,w+2,w+2);box(MINT,a-w/2,b-w/2,w,w)}
  write(n,hub,[x,y+5-5*Math.abs(Math.sin(k*Math.PI*3))-12*up]);
}
function eat(n,go,at,hub,u){write(n,hub,over(n,at,back(n,go)(u),u))}
// The crumbs of the news stay until the number has passed. Where the news took another road, they are laid as the score starts.
function crumbs(t){
  for(const n of run.merge.trees)for(const go of n.goes){
    const was=run.laid(go.to,n.i),start=run.time.woken+140,grown=was===undefined?clamp((t-start)/230):t>=was?1:0,left=easeInOutCubic(clamp(1-(t-go.at)/go.ms)),p=foot(go.to),q=foot(n.i),many=Math.max(3,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/8));
    for(let k=1;k<many;k++){const u=k/many;if(u>grown||u>left||t>=go.at+go.ms)continue;const [x,y]=arc(p,q,u,10);box(OUT,x-3.5,y-2.5,7,5);box(MINT,x-2.5,y-1.5,5,3);box('#fffdf2',x-2,y-1.5,2,1)}
  }
}
function tread(n,go,at,hub,u){const p=go.tiles??=wayBack(n.i,go.to),k=Math.min(p.length-2,Math.floor(u*(p.length-1))),v=u*(p.length-1)-k;write(n,hub,over(n,at,line(foot(p[k]),foot(p[k+1]),easeInOutCubic(v)),u))}
// The tiles on the way, each lit as the number comes to it: [cell, line, fill].
const treads=t=>run.merge.trees.flatMap(n=>n.goes.flatMap(go=>(go.tiles??=wayBack(n.i,go.to)).slice(1,-1).flatMap((i,k)=>{const u=(t-go.at-(k+.6)*TREAD)/300;if(u<0||u>=1)return [];const a=Math.min(1,u*300/80,(1-u)/.35);return [[i,MINT+alpha(a),MINT+alpha(.45*a)]]})));
const collects=n=>!!n.from.length;
// All numbers run to one place, become one there, and that one goes home.
function split(group,t){
  const {go}=group[0],u=(t-go.at)/go.ms;if(u<=0||u>=1)return;
  if(group.length<2)return spark(group[0].n,go,high(group[0].n),collects(group[0].n),u);
  const home=foot(go.to),all=group.map(x=>foot(x.n.i)),mid=[0,1].map(k=>home[k]+.55*(all.reduce((s,p)=>s+p[k],0)/all.length-home[k])),MEET=.5;
  if(u<MEET){const v=u/MEET;group.forEach((x,k)=>comet(g,w=>line(all[k],mid,easeInOutCubic(clamp(w))),v,MINT));joined(group.map((x,k)=>({v:x.n.result,big:collects(x.n),p:over(x.n,high(x.n),line(all[k],mid,easeInOutCubic(v)),v)})));return}
  const v=(u-MEET)/(1-MEET),p=w=>line(mid,home,easeInQuad(clamp(w))),[x,y]=p(v);ring(g,...mid,v,MINT,12);comet(g,p,v,MINT);
  say({v:group.reduce((s,x)=>s+x.n.result,0),ms:t-go.at-MEET*go.ms},x,y-21,2,'gain');
}
// The ring takes every number along that it passes.
function sweep(group,t){
  joined(group.filter(({go})=>t>go.at&&t<go.at+go.ms).map(({n,go})=>{const u=(t-go.at)/go.ms;return {v:n.result,big:collects(n),p:over(n,high(n),line(foot(n.i),foot(go.to),u),u)}}));
}
// Numbers {v, big, p} that arrive together. Those that would lie on each other become one.
function joined(riding){
  const heaps=[];
  for(const r of riding){const near=heaps.filter(h=>h.some(x=>Math.abs(x.p[0]-r.p[0])<26&&Math.abs(x.p[1]-r.p[1])<17));for(const h of near)heaps.splice(heaps.indexOf(h),1);heaps.push([r,...near.flat()])}
  for(const h of heaps){const big=h.length>1||h[0].big;say({v:h.reduce((s,x)=>s+x.v,0)},...[0,1].map(k=>h.reduce((s,x)=>s+x.p[k],0)/h.length),big?2:1,h.length===1&&big?'total':'gain')}
}
const groups=()=>new Set(run.merge.trees.flatMap(n=>n.goes.map(go=>go.group)));
// The ring itself, on the ground, only on the board.
function closing(t){
  const o=middle(0),x=middle(N-1),y=middle(N*(N-1));
  for(const [{go}] of groups()){
    const r=(go.at+go.ms-t)/go.pace;if(r<=0||r>=go.reach)continue;const a=go.to%N,b=Math.floor(go.to/N);
    for(const [late,size,shade] of [[.4,3,MINT+'80'],[0,5,MINT]]){
      const far=r+late,n=Math.round(far*90);g.globalAlpha=clamp((go.reach-r)/.4);
      for(let k=0;k<n;k++){const c=a+Math.cos(k/n*Math.PI*2)*far,d=b+Math.sin(k/n*Math.PI*2)*far;if(c<-.45||d<-.45||c>N-.55||d>N-.55)continue;const [px,py]=[0,1].map(j=>o[j]+(c*(x[j]-o[j])+d*(y[j]-o[j]))/(N-1));box(shade,px-size/2,py-1.5,size,late?2:3)}
    }
  }
  g.globalAlpha=1;
}
// Where the number of a tree stands: higher over a tree that collects.
const high=n=>{const [x,y]=middle(n.i);return [x,y-(collects(n)?44:30)]};
function merged(t){
  const {trees,end}=run.merge,{together}=run.way,list=[];
  if(together)for(const x of groups())list.push([2,()=>together(x,t)]);
  for(const n of trees){
    const hub=!!n.from.length,last=n===end,at=high(n),leaves=n.goes.length?Math.min(...n.goes.map(go=>go.at)):n.pay??(last?run.time.fly:1e9);
    if(t>=leaves){
      if(!together)for(const go of n.goes)list.push([2,()=>travel(n,go,at,hub,t)]);
      const u=(t-n.pay)/330;if(u>0&&u<1)list.push([3,()=>put({v:n.result},...arc(at,goal(),easeInOutCubic(u),4),2,'total')]);
      continue;
    }
    if(n.done&&t>=n.done){if(last)run.from=at;list.push([last?4:1,()=>{burst(g,at,(t-n.done)/420,last?2:1);say({v:n.result,ms:t-n.done},...at,last?4:t<n.done+260?3:2,'total')}]);continue}
    const sum=seen(n.sums,t);if(!sum)continue;if(last&&!hub)run.from=at;
    // Its multiplier stands above the number and is pressed into it. Smaller when several trees collect at once.
    const many=trees.filter(x=>x.lit&&x.done===n.done).length>1,up=many?17:24;
    list.push([hub?1:0,()=>{say(sum,...at,hub?2:1,'gain');if(hub&&n.steps.length&&t>=n.steps[0]){let m=1;const parts=n.parts.map((p,k)=>({at:n.steps[k],v:mark(m+=p.add)}));say(seen(parts,t),at[0],at[1]-up+Math.round((up-3)*easeInQuad(between(t,n.done-90,n.done))),many?1:2,'boost')}}]);
  }
  for(const [,f] of list.sort((a,b)=>a[0]-b[0]))f();
}


// The total on its way to the score. Chains that pay by themselves have done it in merged().
function payIn(t){const u=(t-run.time.fly)/(run.time.land-run.time.fly);if(u>=0&&u<1&&run.from&&!(run.merge&&!run.merge.end)){const p=arc(run.from,goal(),easeInOutCubic(u),4);digits(g,set.style,{v:run.m.gained},...p,u<.5?3:2,'total')}}
// The cells that collect right now: [cell, line, fill].
function lit(c,t){run=c;const s=c.merge?null:now(t);return c.merge?[...c.merge.trees.filter(n=>t>=n.lit&&t<n.done+300).map(n=>[n.i,'','#fffdf238']),...c.way.tiles?treads(t):[]]:s&&s.hub>=0&&t<c.time.fly?[[s.hub,GOLD,GOLD+'30']]:[]}
const DRAW=[receipt,boxes,single,map,merged];let seenFrom='';
return {WAYS,build,say,seen,mark,above,panel,lit,
  // On the ground, before the trees.
  under(c,t){run=c;const from=[0,N-1].map(middle).join();if(from!==seenFrom){seenFrom=from;for(const n of c.merge?.trees??[])for(const go of n.goes)go.path=go.ends=undefined}if(!c.merge)return;if(c.way.root)roots(t);if(c.way.crumbs)crumbs(t);if(c.way.ring)closing(t)},
  over(c,t){run=c;DRAW[set.look](t)},payIn(c,t){run=c;payIn(t)}};
}
