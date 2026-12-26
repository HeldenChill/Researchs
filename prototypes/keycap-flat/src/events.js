// The event study page: press an event or the chain, watch the board react once. Nothing here is a video.
// event-beats.js says when each part happens in each set, this file draws it from time alone. Trees and ground are the pixel page's.
import {N,nameOf,apply,single,chainDemo} from './event-scenes.js';
import {EVENTS,SETS,SPARKS,perform,peak} from './event-beats.js';
import {sparkArt,sign,ring,comet} from './spark-art.js';
import {W,H,CLIFF,left,top,span,tile,sides,edge} from './land.js';
import {canvas,tinted,clusterOf,OUT} from './pixel-trees.js';
import {stand,spring,rise,sink,birth,dies,dust} from './life.js';
import {icon} from './icons.js';
import {number,burst,arc,between,clamp,easeInQuad,easeOutCubic,easeInOutCubic,easeOutBack} from './pixel-fx.js';
import {scoreAudio,keySound} from './score-audio.js';

const $=id=>document.getElementById(id),make=(tag,props={})=>Object.assign(document.createElement(tag),props),KEYS=Object.keys(EVENTS),DEMO=chainDemo();
const HEAD=64,SIDE=12,WIDE=N*W+2*SIDE,HIGH=HEAD+N*H+CLIFF+4,ox=WIDE/2-W/2,oy=HEAD,LEVEL=1;
const stage=$('stage'),g=stage.getContext('2d');
stage.width=WIDE;stage.height=HIGH;
const middle=i=>[ox+left(i)+W/2,oy+top(i)+H/2],above=i=>{const [x,y]=middle(i);return [x,y-42]};
const art=sparkArt(middle,N),order=[...Array(N*N).keys()].sort((a,b)=>top(a)-top(b)||a-b);

// ---------- ground ----------
const sheet=canvas(WIDE,HIGH),faces=[];
{const c=sheet.getContext('2d');
  for(let i=0;i<N*N;i++){
    sides(c,i,LEVEL,ox+left(i),oy+top(i));tile(c,i,LEVEL,ox+left(i),oy+top(i));
    faces[i]=canvas(W,31);tile(faces[i].getContext('2d'),i,LEVEL,0,0);
  }}
// A tile that was hit jumps and settles, the same curve as the pixel page.
const STRIKE=360;
const jump=(u,force)=>u<0||u>=1?0:Math.round((5*Math.cos(u*9)*(1-u)**2-9*Math.sin(u*Math.PI)*(1-u))*force);
const alpha=a=>Math.round(clamp(a)*255).toString(16).padStart(2,'0');

// ---------- switches ----------
let setKey='icon',now=false,rate=1,dim=true,words=false,sound=true,nobody=false;
const audio=scoreAudio(keySound(()=>sound));

// ---------- one press ----------
let run=null,last=null,queue=[],base=0,since=performance.now(),waiting=false;
const clock=()=>base+(performance.now()-since)*rate;
function setRate(r){base=clock();since=performance.now();rate=r}
// what = {kind:'event',key}, {kind:'chain'} or {kind:'wave',w}: one wave of the chain, on the board as it was then.
const sceneOf=what=>what.kind==='event'?single(what.key,nobody):what.kind==='chain'?DEMO:{board:DEMO.waves.slice(0,what.w).flat().reduce(apply,DEMO.board),waves:[DEMO.waves[what.w]]};
// What each moment sounds like.
const SOUNDS={planted:['snap',0],woken:['score',6],death:['death',0],cleared:['snap',0],birth:['boost',8]};
function cues({style,scene,moments,beats,causes}){
  const list=[],add=(at,kind,rank=0)=>list.push({at,kind,rank});
  for(const b of causes){const {key}=moments[b.m];if(key==='planted')add(b.at,'snap');else if(key==='death')add(b.at+b.ms*.8,'death');else add(b.at,'attach')}
  if(style==='loud'){
    for(const b of beats)if(b.kind==='shout')add(b.at,...SOUNDS[moments[b.m].key]);
    for(const [n,b] of beats.filter(b=>b.kind==='react').entries())add(b.at,'return',Math.min(12,2+2*n));
  }else if(style==='now'){for(const b of beats)if(b.kind==='stir')add(b.at,'activate')}
  else for(const w of scene.waves.keys()){
    // One note for each wave, rising: the order of a chain can be heard.
    const heads=beats.filter(b=>b.w===w&&b.kind==='head').sort((a,b)=>a.at-b.at),news=heads[0]??beats.find(b=>b.w===w&&b.kind!=='cause');
    // One by one: every icon has its own note, and they climb.
    if(style==='queue'&&heads.length>1){heads.forEach((b,k)=>add(b.at,'score',Math.min(12,2*w+k)));continue}
    if(news)add(news.at,...(scene.waves.length>1?['score',Math.min(12,2*w)]:SOUNDS[moments[news.m].key]));
  }
  return list;
}
// In the light sets and in the game's look the clearing tree is pointed at. Set 1 stays as it was built.
const light=style=>!['loud','now','still'].includes(style);
// Every tile that jumps during this press: {i, at, force, color}.
function hitsOf({style,moments,beats,causes,known}){
  const hits=[],hit=(i,at,force,color='#ffffff')=>hits.push({i,at,force,color});
  for(const b of causes){
    const m=moments[b.m];
    if(m.key==='planted')hit(m.from[0],b.at,1.4);
    if(m.key==='woken')hit(m.from[0],b.at,.8);
    if(m.key==='death'&&style==='now')hit(m.from[0],b.at+b.ms*.8,.8,'#c9ab80');
    if(m.key==='cleared'&&m.by!==undefined&&style!=='loud')hit(m.by,b.at,.8);
  }
  for(const b of beats){
    const m=moments[b.m],c=EVENTS[m.key].color;
    if(b.kind==='stir')hit(b.i,b.at,.7,b.woken?'#8fe9ff':'#ffffff');
    if(b.kind==='shout')for(const i of m.from)hit(i,b.at,1.1,c);
    if(b.kind==='react')hit(b.i,b.at,1.5,c);
    if(b.kind==='hop')hit(b.i,b.at,.8,c);
    // A tile with a tree on it only lights up: a tree that jumps has heard something.
    if(b.kind==='tread'&&!known[b.i])hit(b.i,b.at,.45,c);
  }
  return hits;
}
const blank=()=>({sounded:new Set(),at:clock()});
function play(what,keep=false){
  if(!keep)queue=[];
  const scene=sceneOf(what),style=now?'now':setKey,{ms,beats}=perform(style,scene.waves);
  // The board with the planted card on it: the names of everyone who can be told something.
  const known=scene.waves.flat().filter(m=>m.key==='planted').reduce(apply,scene.board);
  run={...blank(),what,style,scene,known,ms,beats,moments:scene.waves.flat(),swept:new Set(scene.waves.flat().filter(m=>m.key==='cleared').flatMap(m=>m.from)),causes:beats.filter(b=>b.kind==='cause').sort((a,b)=>a.at-b.at)};
  run.cues=cues(run);run.hits=hitsOf(run);last=what;
  for(const b of document.querySelectorAll('[data-event]'))b.setAttribute('aria-pressed',what.kind==='event'&&b.dataset.event===what.key);
  $('chain').setAttribute('aria-pressed',what.kind!=='event');
  request();
}
function tour(){queue=KEYS.slice(1).map(key=>({kind:'event',key}));play({kind:'event',key:KEYS[0]},true)}
const again=()=>{if(last)play(last)};

// ---------- trees ----------
function shade(x,y){g.fillStyle='#0000004d';g.fillRect(x-5,y-1,14,3);g.fillRect(x-3,y-2,10,5)}
function grove(i,cell,{sx=1,sy=1,dx=0,dy=0,tint=null}={}){
  const [x,y]=middle(i);
  for(const t of clusterOf(cell)){shade(x+t.x,y+t.y+dy);stand(g,tint?tinted(t.img,tint,.7):t.img,x+t.x+dx,y+t.y+dy,sx,sy)}
}
const stumpOf=c=>({dead:true,s:c.s,gift:c.gift,genome:c.genome,lived:c.age,stood:0});
// Where the news of a moment starts. A birth has two parents, a clearing can have two stumps.
const spot=m=>{const list=m.from.map(middle);return [list.reduce((a,p)=>a+p[0],0)/list.length,list.reduce((a,p)=>a+p[1],0)/list.length]};
// In the game look the year's end takes what was cleared too early.
const gone=(i,t)=>run.style==='now'&&t>=run.ms&&run.swept.has(i);
// The trees of one cell at time t of the press. press = how far its tile is from rest.
function cellTrees(i,t,press){
  let cell=run.scene.board[i],sx=1,sy=1,dx=0,tint=null;
  const [x,y]=middle(i);
  for(const b of run.causes){
    const m=run.moments[b.m],here=m.from.includes(i),u=(t-b.at)/b.ms;
    if(u<0||!here&&!(m.by===i&&light(run.style)))continue;
    if(here&&m.key==='planted'){cell=m.card;if(t-b.at<300)[sx,sy]=rise((t-b.at)/300)}
    else if(here&&m.key==='death'){
      if(u>=1){cell=stumpOf(cell);continue}
      if(u>=.8)grove(i,stumpOf(cell),{dy:press});
      for(const tr of clusterOf(cell))dies[m.how](g,tr.img,x+tr.x,y+tr.y+press,m.how==='age'?clamp(u*1.25-.12*tr.k):u,i+tr.k);
      return;
    }else if(here&&m.key==='cleared'){
      // In the game look a clearing can come before the death: the tree still stands, so nothing happens to it yet.
      if(!cell?.dead)continue;
      if(u>=1){cell=null;continue}
      for(const tr of clusterOf(cell))sink(g,tr.img,x+tr.x,y+tr.y+press,u);
      return;
    }else if(u<1){
      // The one that acts crouches and springs. Parents lean together.
      if(here&&m.key==='birth'){const [p,q]=m.from.map(middle),d=Math.hypot(q[0]-p[0],q[1]-p[1])||1;dx=Math.round((i===m.from[0]?1:-1)*(q[0]-p[0])/d*9*Math.sin(Math.PI*easeOutCubic(clamp((t-b.at)/560))))}
      else [sx,sy]=spring(u);
    }
  }
  if(!cell||gone(i,t))return;
  // The listener: it ducks, springs past its height and flashes the colour of what it heard.
  for(const b of run.beats)if((b.kind==='react'||b.kind==='hop')&&b.i===i){
    const u=(t-b.at)/b.ms;if(u<0||u>=1)continue;
    const m=run.moments[b.m];
    // Set 3 changes the ground only.
    [sx,sy]=spring(u);if(u<.3&&run.style!=='floor')tint=EVENTS[m.key].color;
    if(b.lean)dx=Math.round(Math.sign(spot(m)[0]-x)*4*Math.sin(Math.PI*u));
  }
  grove(i,cell,{sx,sy,dx,dy:press,tint});
}

// ---------- signs ----------
// A sign on a dark plate with a bright edge. big = the sign at twice its size.
function plate(key,x,y,big,scale=1){
  if(scale<=.05)return;
  const art=big?22:11,w=Math.round((art+8)*scale),x0=Math.round(x-w/2),y0=Math.round(y-w/2),a=Math.round(art*scale);
  g.fillStyle=OUT;g.fillRect(x0-1,y0-1,w+2,w+2);g.fillStyle=EVENTS[key].color;g.fillRect(x0,y0,w,w);
  g.fillStyle=OUT;g.fillRect(x0+2,y0+2,w-4,w-4);g.drawImage(sign(key),Math.round(x-a/2),Math.round(y-a/2),a,a);
}
// What a listener says: the sign in a bubble with a tail, and how many when one stands for many.
function bubble(key,x,y,count,scale){
  if(scale<=.05)return;
  const w=Math.round((count?38:19)*scale),h=Math.round(17*scale),x0=Math.round(x-w/2),y0=Math.round(y-h/2),a=Math.round(11*scale),c=EVENTS[key].color;
  g.fillStyle=OUT;g.fillRect(x0-2,y0,w+4,h);g.fillRect(x0,y0-2,w,h+4);
  g.fillStyle=c;g.fillRect(x0-1,y0,w+2,h);g.fillRect(x0,y0-1,w,h+2);
  g.fillStyle=OUT;g.fillRect(x0+1,y0+1,w-2,h-2);
  for(let k=0;k<4;k++){g.fillStyle=c;g.fillRect(Math.round(x)-3+k,y0+h+1+k,7-2*k,1)}
  g.drawImage(sign(key),count?x0+4:Math.round(x-a/2),Math.round(y-a/2),a,a);
  if(count&&scale>.8)number(g,'×'+count,[x0+w-12,y],11,'gain');
}
// What lies on the ground, under the trees.
function ground(t,press){
  for(const b of run.beats){
    art.under(g,run.style,run.moments[b.m],b,t);
    if(b.kind==='tread'){const u=(t-b.at)/b.ms,c=EVENTS[run.moments[b.m].key].color;if(u>=0&&u<1)edge(g,ox+left(b.i),oy+top(b.i)+press[b.i],c+alpha(1-u),c+alpha(.6*(1-u)))}
    if(b.kind!=='shout'&&b.kind!=='react'&&b.kind!=='pad')continue;
    const m=run.moments[b.m],color=EVENTS[m.key].color,u=(t-b.at)/b.ms;
    if(b.kind==='shout'){const [x,y]=spot(m);ring(g,x,y+3,u,color,46);ring(g,x,y+3,u-.25,'#fffdf2',34)}
    if(b.kind==='react'){const [x,y]=middle(b.i);ring(g,x,y+3,u,color,30)}
    if(b.kind==='pad'&&t>=b.at){
      // A tile lights in the colour of the news. It comes fast and leaves gently.
      const a=Math.min(1,(t-b.at)/120,b.stay?1:Math.max(0,(1-u)/.35));
      if(a>0)for(const i of b.on==='source'?m.from:[b.i])edge(g,ox+left(i),oy+top(i)+press[i],color+alpha(a),color+alpha(.5*a));
    }
  }
}
// What happens in the air, over the trees.
function air(t){
  const {beats,moments,style}=run;
  for(const b of run.causes){
    const m=moments[b.m],u=(t-b.at)/b.ms;
    // The game's clear icon floats a little longer than the trees take to sink.
    const v=(t-b.at)/520;if(m.key==='cleared'&&style==='now'&&v>=0&&v<1)for(const i of m.from)if(run.scene.board[i]?.dead){const [x,y]=middle(i);icon(g,'clear',x,y-20-Math.round(8*easeOutCubic(v)))}
    if(u<0||u>=1)continue;
    if(m.key==='planted'){const at=middle(m.from[0]);dust(g,at,u);burst(g,at,u,1.3,['#69a04b','#abd16e','#fffdf2'])}
    if(m.key==='birth'){const [p,q]=m.from.map(middle);birth(g,[p,q],[WIDE/2,HIGH+10],m.card,u)}
  }
  for(const b of beats){
    const u=(t-b.at)/b.ms;if(u<0)continue;
    const m=moments[b.m],color=EVENTS[m.key].color;
    // How big a sign is now: it pops, and shrinks away unless it stays.
    const size=()=>Math.max(0,easeOutBack(clamp((t-b.at)/200)))*(b.stay?1:clamp((b.at+b.ms-t)/150));
    if(b.kind==='stir'&&b.woken&&u<1){const [x,y]=middle(b.i);icon(g,'wake',x,y-26-Math.round(8*easeOutCubic(u)))}
    // Set 1. The shout: the sign pops up where it happened and stays until it has been sent on.
    if(b.kind==='shout'){
      const [sx,sy]=spot(m),leave=Math.max(...beats.filter(x=>x.m===b.m&&(x.kind==='travel'||x.kind==='fade')).map(x=>x.at));
      const pop=clamp((t-b.at)/240),gone=clamp((t-leave-60)/160);
      if(!gone)burst(g,[sx,sy-50],u,1.6,[color,'#fffdf2']);
      plate(m.key,sx,sy-14-36*easeOutCubic(pop),true,Math.max(0,easeOutBack(pop))*(1-gone));
    }
    if(b.kind==='travel'&&u<1){
      const [sx,sy]=spot(m),to=above(b.to),at=k=>arc([sx,sy-50],to,easeInOutCubic(clamp(k)),28);
      comet(g,at,u,color);plate(m.key,...at(u),false,1.25);
    }
    // The sign slams down on the listener and stays there until the next press.
    if(b.kind==='react'){
      const [x,y]=above(b.i),down=clamp(u/.22);
      if(u<1)burst(g,[x,y],between(u,.2,.75),1.2,[color,'#fffdf2']);
      plate(m.key,x,y-16*(1-easeInQuad(down)),false,1+.9*(1-down));
    }
    if(b.kind==='points'){const [x,y]=above(b.i),pop=1-easeOutCubic(clamp(u*3));number(g,'+'+b.n,[x,y-18-6*easeOutCubic(clamp(u))],12*(1+.7*pop),'gain')}
    if(b.kind==='fade'&&u<1){const [sx,sy]=spot(m);for(let j=0;j<10;j++){const a=j*Math.PI/5,r=6+18*easeOutCubic(u);g.fillStyle='#8d958f';if(u<.5+j%3*.2)g.fillRect(Math.round(sx+Math.cos(a)*r),Math.round(sy-50+Math.sin(a)*r*.6),2,2)}}
    art.over(g,style,m,b,t);
    // Set 2. One light along the ground.
    if(b.kind==='spark'&&u<1){const [ax,ay]=spot(m),[bx,by]=middle(b.to);comet(g,k=>arc([ax,ay+4],[bx,by+4],easeInOutCubic(clamp(k)),10),u,color)}
    // Sets 2, 3 and 4: signs that do not fly.
    if(b.kind==='sign'&&(b.stay||u<1)){
      if(style==='bubble'){
        const list=b.on==='group'?m.to.map(l=>above(l.i)):[above(b.i)],x=list.reduce((a,p)=>a+p[0],0)/list.length,y=Math.min(...list.map(p=>p[1]));
        bubble(m.key,x,y-4,b.on==='group'?b.group:0,size());
      }else{const [x,y]=spot(m);plate(m.key,x,b.on==='floor'?y+12:y-34,false,size()*(b.on==='floor'?1:1.25))}
    }
  }
}

// ---------- set 5: the strip ----------
let chips=[],shown='[]';
function strip(t){
  const on=!now&&setKey==='track'&&last;
  if(on&&run.what.kind!=='wave')chips=run.beats.filter(b=>b.kind==='step'&&t>=b.at).map(b=>({key:run.moments[b.m].key,count:b.count,w:run.what.kind==='chain'?b.w:null,lit:t<b.at+b.ms}));
  else if(on)chips=chips.map(c=>({...c,lit:c.w===run.what.w&&t<run.ms}));
  const list=on?chips:[],sig=JSON.stringify(list);if(sig===shown)return;shown=sig;
  $('strip').replaceChildren(...list.map(c=>{
    const b=make('button',{className:c.lit?'lit':'',title:c.w===null?EVENTS[c.key].label:'Play this step again'}),img=make('img',{src:sign(c.key).toDataURL(),alt:EVENTS[c.key].label});
    b.style.setProperty('--c',EVENTS[c.key].color);b.append(img,c.count>1?'×'+c.count:'');
    if(c.w===null)b.disabled=true;else b.onclick=()=>play({kind:'wave',w:c.w});
    return b;
  }));
}

// ---------- one picture ----------
function draw(){
  waiting=false;const t=clock()-run.at;
  for(const [k,c] of run.cues.entries())if(t>=c.at&&!run.sounded.has(k)){run.sounded.add(k);audio.hit(c.kind,c.rank,.6)}
  g.imageSmoothingEnabled=false;
  g.fillStyle='#16181d';g.fillRect(0,0,WIDE,HIGH);g.drawImage(sheet,0,0);
  const press=Array(N*N).fill(0),flash=Array(N*N).fill(null);
  for(const h of run.hits){const u=(t-h.at)/STRIKE;if(u<0||u>=1)continue;press[h.i]=jump(u,h.force);flash[h.i]={color:h.color,a:.6*(1-u)}}
  const tileAt=i=>{
    const x=ox+left(i),y=oy+top(i),d=press[i];
    if(d){g.fillStyle='#090b0e';for(let r=0;r<31;r++){const [a,b]=span(r);g.fillRect(x+a,y+r,b-a,1)}g.drawImage(faces[i],x,y+d)}
    if(flash[i])edge(g,x,y+d,flash[i].color,flash[i].color+alpha(flash[i].a));
  };
  for(const i of order)tileAt(i);
  // Set 1: listeners keep a marked tile.
  const heard=run.beats.filter(b=>b.kind==='react'&&t>=b.at),colorOf=b=>EVENTS[run.moments[b.m].key].color;
  for(const b of heard)edge(g,ox+left(b.i),oy+top(b.i)+press[b.i],colorOf(b),colorOf(b)+'38');
  ground(t,press);
  for(const i of order)cellTrees(i,t,press[i]);
  // Set 1: the rest of the board steps back while the news travels.
  const shouts=run.beats.filter(b=>b.kind==='shout');
  if(dim&&shouts.length){
    const k=clamp((t-shouts[0].at)/150)*(1-clamp((t-run.ms-400)/250));
    if(k>0){
      // Lit: where the news of this wave started, and everyone who has heard. Each in the colour of its news.
      const wave=Math.max(0,...shouts.filter(b=>t>=b.at).map(b=>b.w)),lit=new Map();
      for(const b of shouts)if(b.w===wave)for(const i of run.moments[b.m].from)lit.set(i,[colorOf(b),'']);
      for(const b of heard)lit.set(b.i,[colorOf(b),colorOf(b)+'38']);
      g.fillStyle=`rgba(9,11,15,${.55*k})`;g.fillRect(0,0,WIDE,HIGH);
      for(const i of order)if(lit.has(i)){g.drawImage(faces[i],ox+left(i),oy+top(i)+press[i]);tileAt(i);edge(g,ox+left(i),oy+top(i)+press[i],...lit.get(i))}
      ground(t,press); // on the ground, so under the trees
      for(const i of order)if(lit.has(i))cellTrees(i,t,press[i]);
    }
  }
  air(t);strip(t);label(t);say(t);
  document.body.dataset.playing=t<run.ms?(run.what.kind==='event'?run.what.key:run.what.kind):'';
  document.body.dataset.heard=run.beats.filter(b=>(b.kind==='react'||b.kind==='hop')&&t>=b.at).map(b=>b.i).join();
  if(queue.length&&t>=run.ms+900)play(queue.shift(),true);
  else if(t<run.ms+700||queue.length)request();
}
function request(){if(!waiting){waiting=true;requestAnimationFrame(draw)}}

// ---------- words, off unless asked for ----------
const labels=$('labels');let labelled='';
// The names follow the board: a cleared cell loses its name, a dead tree becomes a stump.
function label(t){
  const board=run.causes.filter(b=>t>=b.at+(run.moments[b.m].key==='planted'?0:b.ms)).reduce((list,b)=>apply(list,run.moments[b.m]),run.scene.board);
  const text=board.map((c,i)=>!c||gone(i,t)?'':c.dead?'stump':nameOf(i,board)),sig=text.join();if(sig===labelled)return;labelled=sig;
  labels.replaceChildren(...text.flatMap((name,i)=>{
    if(!name)return [];const [x,y]=middle(i),e=make('span',{textContent:name});
    e.style.left=x/WIDE*100+'%';e.style.top=(y+7)/HIGH*100+'%';return [e];
  }));
}
const WHAT={planted:'a planting',woken:'being woken',death:'a death',cleared:'a clearing',birth:'a birth'};
function say(t){
  let text='';
  if(run.causes.length){
    const waves=run.scene.waves,w=Math.max(0,...run.causes.filter(b=>t>=b.at).map(b=>b.w));
    const list=waves[w].map(m=>m.to.length?m.to.map(l=>nameOf(l.i,run.known)).join(', ')+' heard '+WHAT[m.key]:'Nobody heard '+WHAT[m.key]);
    text=(run.what.kind==='chain'?'Wave '+(w+1)+' of '+waves.length+': ':'')+list.join('. ')+'.'+(run.style==='now'?' This is how the game shows it now.':'');
  }
  if($('say').textContent!==text)$('say').textContent=text;
}

// ---------- buttons ----------
const press=(id,on)=>$(id).setAttribute('aria-pressed',on);
// "Dim the rest" belongs to set 1 only.
function mode(old){now=old;press('new',!old);press('now',old);$('dim').disabled=old||setKey!=='loud'}
function choose(key){
  setKey=key;for(const b of document.querySelectorAll('[data-set]'))b.setAttribute('aria-pressed',b.dataset.set===key);
  mode(false);
  if(last?.kind==='wave')last={kind:'chain'};
  again();
  document.querySelector(`[data-set=${key}]`).scrollIntoView({block:'nearest'});
}
// The newest family stands first, the first five sets below it. The arrow keys go the same way round.
for(const [n,set] of [...SETS.entries()].sort(([a,s],[b,z])=>!!z.spark-!!s.spark||a-b)){
  if(set===SETS[0]||set.key===SPARKS[0])$('sets').append(make('h2',{textContent:set.spark?'New, from Spark':'The first five'}));
  const chain=perform(set.key,DEMO.waves),most=peak(chain),b=make('button');
  b.dataset.set=set.key;b.setAttribute('aria-pressed',set.key===setKey);
  b.append(make('b',{textContent:'Set '+(n+1)+' · '+set.name}),make('span',{textContent:set.line}),make('small',{textContent:'Chain '+(chain.ms/1000).toFixed(1)+' s, at most '+most+(most===1?' sign or light':' signs or lights')+' at once'}));
  b.onclick=()=>choose(set.key);$('sets').append(b);
}
for(const [n,key] of KEYS.entries()){
  const b=make('button'),img=make('img',{src:sign(key).toDataURL(),alt:''});
  b.dataset.event=key;b.style.setProperty('--c',EVENTS[key].color);b.setAttribute('aria-pressed','false');
  b.append(img,EVENTS[key].label,make('kbd',{textContent:n+1}));b.onclick=()=>play({kind:'event',key});$('events').append(b);
}
for(const [id,text,key,act] of [['all','All five in a row','6',tour],['chain','Chain','C',()=>play({kind:'chain'})]]){
  const b=make('button',{id,onclick:act});b.append(text,make('kbd',{textContent:key}));$('events').append(b);
}
function setMode(old){mode(old);if(last?.kind==='wave')last={kind:'chain'};again()}
$('new').onclick=()=>setMode(false);$('now').onclick=()=>setMode(true);
$('dim').onclick=()=>{dim=!dim;press('dim',dim);again()};
$('slow').onclick=()=>{setRate(rate===1?.5:1);press('slow',rate!==1);again()};
$('sound').onclick=()=>{sound=!sound;press('sound',sound);if(!sound)audio.quiet()};
$('nobody').onclick=()=>{nobody=!nobody;press('nobody',nobody);again()};
$('words').onclick=()=>{words=!words;press('words',words);labels.hidden=$('say').hidden=!words};
$('replay').onclick=again;
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const key=KEYS[+e.key-1],at=SETS.findIndex(s=>s.key===setKey),step={ArrowLeft:-1,ArrowRight:1}[e.key],letter=e.key.toLowerCase();
  if(key)play({kind:'event',key});
  else if(e.key==='6')tour();
  else if(letter==='c')play({kind:'chain'});
  else if(step){e.preventDefault();choose(SETS[(at+step+SETS.length)%SETS.length].key)}
  else if(letter==='n')setMode(!now);
  else if(letter==='r')again();
});
// The board is shown in whole pixels, as large as the window allows.
function fit(){
  const box=$('play').getBoundingClientRect(),r=devicePixelRatio||1,k=Math.max(1,Math.floor(Math.min(box.width*r/WIDE,box.height*r/HIGH)));
  $('frame').style.width=WIDE*k/r+'px';$('frame').style.height=HIGH*k/r+'px';
}
// Before the first press the forest of the single events stands there, with nothing happening.
run={...blank(),what:{kind:'event',key:''},style:'still',scene:single('planted',true),known:[],swept:new Set(),ms:-1000,beats:[],causes:[],moments:[],cues:[],hits:[]};
// Watches the box itself: it can still change size after the first layout, when the pixel font arrives.
new ResizeObserver(fit).observe($('play'));addEventListener('resize',fit);request();
