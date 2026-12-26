// The score study page: one move, scored on the board in five looks and four kinds of numbers. Drawn from time alone.
// score-tell.js says what is told and when, score-art.js draws it. Everything is placed from the middle of the board: x 0 is the middle, y 0 the top of the picture.
import {MOVES} from './score-moves.js';
import {scoreArt,LOOKS,MERGE,MINT,GOLD,alpha} from './score-art.js';
import {digitStyles,sizeOf} from './score-digits.js';
import {N,W,H,CLIFF,left,top,span,tile,sides,edge,shade} from './land.js';
import {canvas,clusterOf} from './pixel-trees.js';
import {stand,spring,sink,dies,dust,rise} from './life.js';
import {icon} from './icons.js';
import {burst,clamp,easeOutCubic} from './pixel-fx.js';
import {scoreAudio,keySound} from './score-audio.js';

const $=id=>document.getElementById(id),stage=$('stage'),g=stage.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)');
const HEAD=68,WIDE=580,HIGH=HEAD+N*H+CLIFF+2;
stage.width=WIDE;stage.height=HIGH;
const middle=i=>[left(i),HEAD+top(i)+H/2],order=[...Array(N*N).keys()].sort((a,b)=>top(a)-top(b)||a-b);
let way=0,thick=4,look=MERGE,style=3,move=0,rate=1,sound=true,hover=-1,run=null,waiting=false,base=0,since=performance.now();
const audio=scoreAudio(keySound(()=>sound)),clock=()=>base+(performance.now()-since)*rate,centre=()=>look===0?246:290;

const set={look,way,thick,style},art=scoreArt({g,middle,N,goal:()=>[-centre()+62,23],receiptAt:()=>[206,8],boxesAt:()=>20,mapAt:()=>[0,0]},set),{WAYS,say,seen,mark,above,panel}=art;

// ---------- the ground of a move ----------
const lands=new Map();
function landOf(m){
  if(!lands.has(m)){
    const sheet=canvas(N*W,HIGH),c=sheet.getContext('2d'),faces=[];
    for(let i=0;i<N*N;i++){const lv=shade(m.soil[i]),x=N*W/2-W/2+left(i),y=HEAD+top(i);sides(c,i,lv,x,y);tile(c,i,lv,x,y);faces[i]=canvas(W,31);tile(faces[i].getContext('2d'),i,lv,0,0)}
    lands.set(m,{sheet,faces});
  }
  return lands.get(m);
}

// ---------- one move ----------
function play(){
  const m=MOVES[move];Object.assign(set,{look,way,thick,style});const c=Object.assign(art.build(m),{start:clock(),sounded:0}),{time,merge}=c,first=[];
  if(m.planted>=0){first.push({i:m.planted,at:230,force:1.4,color:'#ffffff'});c.cues.push({at:230,kind:'snap',rank:0})}
  m.fires.forEach(f=>first.push({i:f.i,at:time.woken+f.wave*190,force:.7,color:'#8fe9ff'}));for(let w=0;w<m.waves;w++)c.cues.push({at:time.woken+w*190,kind:'activate',rank:w});
  c.hits.unshift(...first);
  c.cues.push({at:time.land,kind:'cash',rank:12});if(m.deaths.length)c.cues.push({at:time.falls,kind:'death',rank:0});
  c.cues.sort((a,b)=>a.at-b.at);c.score=[{at:-1e6,v:0},...c.pays];run=c;stage.dataset.score='';
  if(calm.matches){base=clock()+time.leave-1;since=performance.now();c.sounded=c.cues.length}
  for(const b of document.querySelectorAll('[data-move]'))b.setAttribute('aria-pressed',+b.dataset.move===move);
  request();
}

// ---------- the board ----------
const STRIKE=360,jump=(u,force)=>u<0||u>=1?0:Math.round((5*Math.cos(u*9)*(1-u)**2-9*Math.sin(u*Math.PI)*(1-u))*force);
function grove(i,cell,dy,sx=1,sy=1){
  const [x,y]=middle(i);
  for(const t of clusterOf(cell)){g.fillStyle='#0000004d';g.fillRect(x+t.x-5,y+t.y+dy-1,14,3);g.fillRect(x+t.x-3,y+t.y+dy-2,10,5);stand(g,t.img,x+t.x,y+t.y+dy,sx,sy)}
}
function trees(i,t,dy){
  const {m,time}=run,cell=m.before[i],[x,y]=middle(i),u=(t-time.falls)/520,death=m.deaths.find(d=>d.i===i),gone=m.cleared.includes(i);
  if(t>=time.falls+840)return m.after[i]&&grove(i,m.after[i],dy);
  if(!cell)return;
  if(i===m.planted&&t<430)return t<200?undefined:grove(i,cell,dy,...rise((t-200)/230));
  if(u>=0&&death&&!cell.dead){
    if(u<1){for(const tr of clusterOf(cell))dies[death.how](g,tr.img,x+tr.x,y+tr.y+dy,u,i+tr.k);return}
    const stump=m.after[i]??{dead:true,s:cell.s,gift:cell.gift,genome:cell.genome,lived:cell.age,stood:0},v=(u*520-520)/320;
    if(!gone)return grove(i,stump,dy);for(const tr of clusterOf(stump))sink(g,tr.img,x+tr.x,y+tr.y+dy,clamp(v));return;
  }
  if(u>=0&&gone&&cell.dead){for(const tr of clusterOf(cell))if(u<1)sink(g,tr.img,x+tr.x,y+tr.y+dy,u);return}
  // The last thing that struck its tile makes it crouch and spring.
  const h=run.hits.filter(h=>h.i===i&&t>=h.at&&t<h.at+STRIKE).at(-1);grove(i,cell,dy,...(h?spring((t-h.at)/STRIKE):[]));
}
function board(t){
  const {sheet,faces}=landOf(run.m),press=Array(N*N).fill(0),flash=Array(N*N).fill(null);
  for(const h of run.hits){const u=(t-h.at)/STRIKE;if(u<0||u>=1)continue;press[h.i]=jump(u,h.force);flash[h.i]=h.color+alpha(.65*(1-u))}
  g.drawImage(sheet,-N*W/2,0);
  const lit=new Map(art.lit(run,t).map(([i,...c])=>[i,c]));
  for(const i of order){
    const x=left(i)-W/2,y=HEAD+top(i),d=press[i];
    if(d){g.fillStyle='#090b0e';for(let r=0;r<31;r++){const [a,b]=span(r);g.fillRect(x+a,y+r,b-a,1)}g.drawImage(faces[i],x,y+d)}
    if(flash[i])edge(g,x,y+d,flash[i].slice(0,7),flash[i]);else if(lit.has(i))edge(g,x,y+d,...lit.get(i));
  }
  art.under(run,t);
  for(const i of order)trees(i,t,press[i]);
  if(run.m.planted>=0&&t>230&&t<650)dust(g,middle(run.m.planted),(t-230)/420);
  for(const f of run.m.fires){const u=(t-run.time.woken-f.wave*190)/420;if(f.wave>0&&u>0&&u<1){const [x,y]=middle(f.i);icon(g,'wake',x,y-28-Math.round(8*easeOutCubic(u)))}}
}
// ---------- the score, and what a tree did when pointed at ----------
function score(t){
  const x=-centre()+12;panel(x,8,92,30);icon(g,'points',x+13,23);say(seen(run.score,t),x+85,23,2,'total',1);
  art.payIn(run,t);
  if(t>=run.time.land)burst(g,[x+60,23],(t-run.time.land)/420,1.2);
}
function detail(){
  const f=run.m.fires.find(f=>f.i===hover&&f.value>0);if(!f)return;
  g.fillStyle='#090b0f8c';g.fillRect(-centre(),0,WIDE,HIGH);
  const me=run.m.fires.indexOf(f),got=run.m.fires.filter(c=>c.value>0&&c.by.includes(me)).map(c=>({i:c.i,n:c.value/c.by.length})),sum=f.base+got.reduce((n,c)=>n+c.n,0),list=[...f.from,...got];
  for(const i of order)if(i===hover||list.some(c=>c.i===i)){edge(g,left(i)-W/2,HEAD+top(i),i===hover?GOLD:MINT,(i===hover?GOLD:MINT)+'38');grove(i,run.m.before[i],0)}
  for(const c of list)if(c.i!==hover)say({v:c.n},...above(c.i),1,'gain');
  const [x,y]=middle(hover),yy=Math.max(24,y-50),a=sizeOf(sum,style,2),m=mark(f.own),b=f.own===1?0:sizeOf(m,style,2)+8,x0=x-(a+b)/2;
  panel(x0-7,yy-13,a+b+14,26);say({v:sum},x0,yy,2,f.own===1?'total':'gain',-1);if(b)say({v:m},x0+a+8,yy,2,'boost',-1);
}

// ---------- one picture ----------
function draw(){
  waiting=false;const t=clock()-run.start,{time,cues}=run;
  while(run.sounded<cues.length&&t>=cues[run.sounded].at){const c=cues[run.sounded++];if(t-c.at<300)audio.hit(c.kind,c.rank,.6)}
  g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.fillStyle='#16181d';g.fillRect(0,0,WIDE,HIGH);
  // A stamped total shakes the whole board.
  const hard=(t-time.boom-110)/260,q=style===2&&hard>0&&hard<1&&!calm.matches?Math.round(Math.sin(hard*40)*4*(1-hard)):0;
  g.translate(centre(),q);board(t);art.over(run,t);if(t>time.land&&hover>=0)detail();score(t);
  if(t>=time.land)stage.dataset.score=Math.round(run.m.gained);
  if(t<time.end&&!calm.matches)request();
}
function request(){if(!waiting){waiting=true;requestAnimationFrame(draw)}}

// ---------- buttons ----------
const choose=(id,names,set)=>{const e=$(id);names.forEach((n,k)=>e.add(new Option(id==='look'?k+1+' · '+n:n,k)));e.onchange=()=>{set(+e.value);play()}};
choose('look',LOOKS,v=>{look=v;ways()});choose('way',WAYS.map(w=>w.name),v=>{way=v;ways()});const ways=()=>{$('way').parentElement.hidden=look!==MERGE;$('thick').parentElement.hidden=look!==MERGE||!WAYS[way].sized};
$('thick').oninput=e=>{thick=+e.target.value;$('size').value=thick};$('thick').onchange=play;choose('digits',digitStyles,v=>{style=v});
for(const [k,m] of [...MOVES.entries()].reverse()){const b=Object.assign(document.createElement('button'),{textContent:m.name,onclick:()=>{move=k;play()}});b.dataset.move=k;$('moves').prepend(b)}
$('replay').onclick=play;
$('slow').onclick=()=>{base=clock();since=performance.now();rate=rate===1?.5:1;$('slow').setAttribute('aria-pressed',rate!==1);play()};
$('sound').onclick=()=>{sound=!sound;$('sound').setAttribute('aria-pressed',sound);if(!sound)audio.quiet()};
const cellOf=e=>{const b=stage.getBoundingClientRect(),x=(e.clientX-b.left)*WIDE/b.width-centre(),y=(e.clientY-b.top)*HIGH/b.height-HEAD,c=Math.floor((x/32+y/16)/2),r=Math.floor((y/16-x/32)/2);return c>=0&&r>=0&&c<N&&r<N?r*N+c:-1};
stage.onpointermove=e=>{const i=cellOf(e);if(i!==hover){hover=i;request()}};stage.onpointerleave=()=>{hover=-1;request()};
// A tap skips to the end of the telling.
stage.onclick=()=>{const t=clock()-run.start,to=run.time.land;if(t<to){base=clock()+to-t;since=performance.now();run.sounded=run.cues.findIndex(c=>c.at>=to);audio.quiet();request()}};
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='SELECT')return;const k=e.key.toLowerCase();
  if(LOOKS[+k-1]){look=+k-1;$('look').value=look;ways();play()}else if(k==='m'&&look===MERGE){way=(way+1)%WAYS.length;$('way').value=way;ways();play()}else if(k==='n'){style=(style+1)%4;$('digits').value=style;play()}else if(k==='r')play();
});
$('look').value=look;$('digits').value=style;
// Whole pixels, as large as the window allows.
function fit(){const b=$('play').getBoundingClientRect(),r=devicePixelRatio||1,k=Math.max(1,Math.floor(Math.min(b.width*r/WIDE,b.height*r/HIGH)));stage.style.width=WIDE*k/r+'px';stage.style.height=HIGH*k/r+'px'}
new ResizeObserver(fit).observe($('play'));play();
