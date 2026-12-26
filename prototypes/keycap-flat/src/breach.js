// Forest_Bloom as an isometric pixel board in the spirit of Into the Breach. All sprites are drawn here, none are copied.
// Trees are in pixel-trees.js. Rules come from the simulator.
import {START,pure,noLand,helps,reachOf,childrenOf,pairs,lifeLeft,plant,year,birthPrice,laterMates,kin} from './forest.js';
import {CLAY_YEARS} from '../../forestbloom-sim/src/ground.js';
import {isHub as joins} from '../../forestbloom-sim/src/merge.js';
import {GROUNDS} from './grounds.js';
import {sign,cellTile,cellSides,cellWall} from './ground-art.js';
import {news,causes,lostTo} from './news.js';
import {ruleOf,doesOf,sentence} from './words.js';
import {marked,tips,wordHtml,wordList} from './glossary.js';
import {cards as skins} from './card-styles.js';
import {infoWindow} from './window.js';
import {story,flow,birthClock,heardIn} from './tally.js';
import {EVENTS,SETS,SPARKS,newsOf} from './event-beats.js';
import {sparkArt} from './spark-art.js';
import {kinds,canvas,mix,stageOf,stageNames,clusterOf,tinted,hybrid,hybridLooks,setHybrid} from './pixel-trees.js';
import {view,useView} from './view.js';
import {view3d} from './board3d.js';
import * as hand from './hand.js';
import * as runs from './run.js';
import {NONE,click,ready,aim,lead} from './pick.js';
import {slots,mark,fan,slide,absorb,snap,open as light,ground as breeding,hearts,hint,WAIT} from './pay-marks.js';
import {portrait,mini,parts,cardBack,demo,demoSize,idle,still,arrows} from './cards.js';
import {N,W,H,CLIFF,LAND,shade as shadeOf,left as flatLeft,top as flatTop,span,wall,edge} from './land.js';
import {icon,marks,badges} from './icons.js';
import {face,pile as backs,glint,ways,asleep} from './faces.js';
import {looks} from './score-looks.js';
import {scoreArt,RW} from './score-art.js';
import {digitStyles} from './score-digits.js';
import {stand,spring,rise,leaves,DUCK,dies,sink,network,birth,dust,squeezed,vines,strip,drops,LOSS,CREEP} from './life.js';
import {number,widthOf,burst,ribbon,strike,slam,plate,arc,between,clamp,easeInQuad,easeOutCubic,easeInOutCubic,easeOutBack} from './pixel-fx.js';
import {scoreAudio,keySound} from './score-audio.js';

const TALL=34; // room for trees above the back corner
const $=id=>document.getElementById(id);

// ---------- board ----------
// n = how many cells carry the sign, size = the number of the ability, names = the trees in those cells.
// cost = what a birth takes from this tree and from the first of those, and whether that one is dead. null = said elsewhere.
const meaning={points:n=>n+(n>1?' cells count':' cell counts')+' for points',boost:n=>many(n,'tree')+(n>1?' get':' gets')+' a boost',wake:n=>many(n,'tree')+(n>1?' wake':' wakes')+' up',
  hurry:(n,size)=>many(n,'tree')+(n>1?' wake, each pays ':' wakes, it pays ')+(size==='1'?'a year':size+' years'),
  child:(n,size,[name],cost,hub)=>hub?n>1?'Lets '+n+' trees breed with each other':'Lets the '+name+' breed with it':!cost?'Breeds with the '+name:cost.dead?'Brings back the dead '+name+'. Costs it '+many(cost.mine,'year'):'Breeds with the '+name+': it pays '+many(cost.mine,'year')+', the '+name+' '+short(cost.theirs),clear:n=>many(n,'dead tree')+(n>1?' are':' is')+' cleared',
  strangle:(n,size,names)=>'Takes '+many(+size,'year')+' from '+(n>1?'each of '+n+' trees':'the '+names[0]),feed:n=>'Soil gets richer under '+many(n,'tree')};
let {board,soil}=START,field=noLand(); // field = the grounds of the cells and the years lived there (forest.js)
const kindAt=i=>field.ground[i]?.kind;
let kept=new Map(); // after a move: the years its trees lost, shown until the next move
let quest=null,shown=0; // quest = the run (run.js), null in free play. shown = the score on the plate
let end=null; // the first end of a Burrow, while its other end is picked
const shut=()=>!!quest&&quest.state!=='play'; // shop or end: the board waits
let game=0; // every step has its own luck: the number of the game plus the number of the step. 0 = the first page, always the same.
// The page's own time, so everything can play slower or faster.
let rate=1,base=0,since0=0,tick=0;const clock=()=>base+(performance.now()-since0)*rate;
let chosen=0,pointed=-1,locked=-1,busy=null,queued=false,score=0,best=0;
const past=[],born=Array(36).fill(-1e9),none=()=>Array(36).fill(null),calm=matchMedia('(prefers-reduced-motion: reduce)');
const stage=$('stage'),pen=stage.getContext('2d');
let scale=2,ox=0,oy=0,land=null,rims=null,keys=[],tops=[];
const level=i=>shadeOf(soil[i]);
// Where a cell stands. The 3D page turns the board, so it gives its own places.
const left=i=>view?view.left(i):flatLeft(i),top=i=>view?view.top(i):flatTop(i);
function fit(){
  const box=$('play').getBoundingClientRect(),r=devicePixelRatio||1,w=box.width*r,h=box.height*r;
  scale=Math.max(1,Math.floor(Math.min(w/(N*W+6),h/(N*H+CLIFF+TALL+4))));
  stage.width=Math.ceil(w/scale);stage.height=Math.ceil(h/scale);
  stage.style.width=stage.width*scale/r+'px';stage.style.height=stage.height*scale/r+'px';
  ox=Math.floor(stage.width/2)-W/2;oy=Math.floor((stage.height-(N*H+CLIFF+TALL))/2)+TALL;view?.fit(stage.width,stage.height,ox,oy,request);request();
}
function paintLand(){
  const x=(N-1)*W/2,sheet=()=>canvas(N*W,N*H+CLIFF);land=sheet();rims=sheet();
  const g=land.getContext('2d'),e=rims.getContext('2d');
  for(let i=0;i<36;i++){
    const key=kindAt(i);cellSides(e,i,key,level(i),x+flatLeft(i),flatTop(i));cellTile(g,i,key,level(i),x+flatLeft(i),flatTop(i)); // this sheet is only ever drawn on the flat board
    // The same tile as a loose key, with a side that shows when it jumps.
    const face=tops[i]=canvas(W,31);cellTile(face.getContext('2d'),i,key,level(i),0,0);
    const k=keys[i]=canvas(W,H+6),q=k.getContext('2d');q.fillStyle=mix(key?GROUNDS[key].land[1]:LAND[level(i)][3],'#0c0f16',.35);
    for(let r=15;r<31;r++){const [a,b]=span(r);q.fillRect(a,r+1,b-a,6)}
    q.drawImage(face,0,0);
  }
  g.drawImage(rims,0,0);
}
const jump=(t,len,high)=>t<0||t>len?0:Math.round(Math.sin(t/len*Math.PI)*high);
// ---------- keys: every cell can be pressed ----------
// A strike starts at the bottom, jumps above its place and settles, as the keycaps do.
const struck=Array(36).fill(null),fx=[];let held=-1,quake=null;
const STRIKE=360;
function press(i,now){
  if(held===i)return 4;
  const s=struck[i],u=s?(now-s.at)/STRIKE:1;if(u<0||u>=1)return 0;
  const w=1-u;return Math.round((5*Math.cos(u*9)*w*w-9*Math.sin(u*Math.PI)*w)*s.force);
}
const hit=(i,at,force=1,color='#ffffff')=>{struck[i]={at,force,color}};
// ---------- life: what a cell is going through ----------
//   grew  {at,was}          its trees change size     dying {at,how,was,by}  its trees fall, the stump is already on the board
//   gone  {at,was}          a stump leaves            lean  {at,to}          a parent bends to its partner
//   losing [{at,by,why,years}]  years a tree loses, one after another
const GROW=400,DIE={age:700,kill:800,toll:600},STUMP={age:.8,kill:.72,toll:.86},SINK=440,LEAN=560,DROP=150,LOSE=720,SWEEP=520;
//   glow  {at,color}        the rim of a ground that does something right now
const GLOW=620;let glow=none();
let grew=none(),dying=none(),gone=none(),lean=none(),losing=none();const nets=new Map();
const calmDown=()=>{for(const e of document.querySelectorAll('.flying,.copy'))e.remove();glow=none();grew=none();dying=none();gone=none();lean=none();losing=none();nets.clear();born.fill(-1e9)};
const during=(x,len,now)=>x?(now-x.at)/len:1;
// Roots spread one tree after the other and pull back from the tips. One net for each tree they start from.
const SPREAD=80,PULL=45,reached=(n,now)=>Math.min(n.max,(now-n.at)/SPREAD),grown=(n,now)=>n.off===null?reached(n,now):reached(n,n.off)-(now-n.off)/PULL;
const netOf=({edges,depth},at,more)=>({edges,depth,max:Math.max(0,...depth.values()),at,off:null,...more});
function drawRoots(g,now,see){
  const web=busy?busy.web:see?.edges.length&&ruleOf(board[see.i]||see.ghost).reach.roots?see:null;
  if(web){const old=nets.get(web.i),n=netOf(web,calm.matches?-1e9:now);if(old&&!calm.matches)n.at=now-Math.max(0,grown(old,now))*SPREAD;if(!old||old.off!==null||old.edges.length!==n.edges.length)nets.set(web.i,n)}
  for(const [i,n] of nets){
    if(web?.i!==i&&n.off===null)n.off=now;const k=grown(n,now);if(n.off!==null&&(k<=0||calm.matches)){nets.delete(i);continue}
    network(g,n.edges,n.depth,k,middle,n.color,n.straight);if(n.off!==null||k<n.max)request();
  }
  // What kills a tree or takes years from it creeps to it over the ground.
  for(const [i,d] of dying.entries()){const u=during(d,DIE[d?.how],now);if(u<0||u>=1||!CREEP[d.how])continue;creep(g,d.by,i,u,d.how)}
  for(const [i,list] of losing.entries())for(const l of list??[]){const u=during(l,LOSE,now);if(u>=0&&u<1&&l.by!==i)creep(g,[l.by],i,u,l.why)}
}
const creep=(g,by,i,u,why)=>{for(const k of by)network(g,[[k,i]],new Map([[i,1]]),Math.min(u/.26,(1-u)/.2),middle,CREEP[why])};
const shake=(at,force)=>{quake={at,force}};
// fx: short pictures over the board. draw gets its own progress, 0 to 1. under = below the running sum, so digits stay readable.
const effect=(at,len,draw,under=false)=>fx.push({at,len,draw,under});
function drawKeys(g,now){
  if(held<0&&!struck.some(s=>s&&now-s.at<STRIKE))return;
  for(let i=0;i<36;i++){ // back to front, so a key in front covers the side of the one behind
    if(lift(i,now))continue; // a raised tile is drawn with its trees
    const x=ox+left(i),y=oy+top(i),d=press(i,now);
    if(d){g.fillStyle='#090b0e';for(let r=0;r<31;r++){const [a,b]=span(r);g.fillRect(x+a,y+r,b-a,1)}}
    g.drawImage(keys[i],0,0,W,d<0?H+6:31,x,y+d,W,d<0?H+6:31);
    const s=struck[i],t=s?(now-s.at)/STRIKE:1;
    if(t>=0&&t<1)edge(g,x,y+d,s.color,s.color+Math.round(150*(1-t)).toString(16).padStart(2,'0'));
  }
  g.drawImage(rims,ox-(N-1)*W/2,oy);
}
// The same presses on the 3D board: the tiles move themselves.
function pressTiles(now){
  for(let i=0;i<36;i++){
    if(lift(i,now))continue;const d=press(i,now);if(d)view.press(i,d);
    const s=struck[i],t=s?(now-s.at)/STRIKE:1;if(t>=0&&t<1)view.mark(i,s.color,s.color+Math.round(150*(1-t)).toString(16).padStart(2,'0'));
  }
}
// A highlight on one tile. The 3D board paints it on the tile itself.
const frame=(i,color,fill,dy=0)=>view?view.mark(i,color,fill):edge(pen,ox+left(i),oy+top(i)+dy,color,fill);
// Who breeds at the end of this year. Asked again only after a move.
let couples={};
const matesOf=i=>{if(couples.board!==board||couples.n!==past.length)couples={board,n:past.length,list:pairs(board,soil,luck()+1,field)};return couples.list.filter(l=>l.includes(i))};
// A tree as it is planted there. Clay gives it more years.
const young=(card,i)=>({...tree(card),age:0,worn:kindAt(i)==='clay'?-CLAY_YEARS:0});
// Which cells the pointed tree, or the tree about to be planted, would change, and who could breed with whom there. Asked for every picture, so the answer is kept.
let planned={};
function plan(){
  const i=pointed>=0?pointed:locked;if(i<0)return null;
  const card=current(),of=[i,cards?card:chosen,board,field,past.length];if(!planned.of||of.some((x,k)=>x!==planned.of[k]))planned={of,see:around(i,card)};return planned.see;
}
function around(i,card){
  if(board[i]&&!board[i].dead){const mates=matesOf(i);return {i,c:board[i],mates,...reachOf(board,i,field),...kin(board,i,couples.list,field)}}
  if(board[i]?.dead||!card)return {i,hit:[],covered:[],edges:[]};
  const next=[...board],c=next[i]=young(card,i);return {i,c,ghost:c,later:laterMates(next,i,field),...reachOf(next,i,field),...kin(next,i,pairs(next,soil,luck()+2,field),field)};
}
function paint(){
  const now=tick=clock();queued=false;if(busy)play(now); // first: it may change the board and the land
  const g=pen,see=busy?null:plan();let moving=!!busy;
  if(!land)paintLand();
  aside=stepAside(now);
  // Spotlight darkens all but the cells this moment is about. The 3D board does that itself.
  const lit=busy?.lit&&looks[look].each?busy.lit:null,after=[]; // after = drawn over the 3D trees
  g.imageSmoothingEnabled=false;
  if(view){view.begin(board.map((_,i)=>level(i)),lit,board.map((_,i)=>kindAt(i)));g.clearRect(0,0,stage.width,stage.height)} // the land goes under all of this at the end
  else{
    g.fillStyle='#16181d';g.fillRect(0,0,stage.width,stage.height);
    g.fillStyle='#0b0c10';for(let r=0;r<N*32;r++){const half=r<N*16?r*2+4:(N*32-r)*2;g.fillRect(ox+W/2-half+aside[0],oy+r+CLIFF+8+aside[1],half*2,1)}
  }
  // Board and numbers shake as one, the buttons stay still.
  const tale=busy?.tale,telling=f=>{if(tale){g.save();g.translate(...home0());f(tale,now-tale.start);g.restore()}};
  const q=quake?(now-quake.at)/340:1,sway=q>=0&&q<1?Math.sin(q*24)*(1-q)**3*quake.force:0;g.save();g.translate(Math.round(sway*.5)+aside[0],Math.round(sway)+aside[1]);
  if(view)pressTiles(now);else{g.drawImage(land,ox-(N-1)*W/2,oy);drawKeys(g,now)}
  // While a cell is picked for a ground, those that gain nothing from it are dark.
  if(aimed())for(let i=0;i<36;i++)if(!useful(i))frame(i,'','#0b0d11b4');
  // Everything is paid: the cells it can go to light up, until one of them is pointed at.
  const cells=!busy&&cards&&full()&&(!offered()||aimed())&&pointed<0&&locked<0?[...board.keys()].filter(i=>aimed()?useful(i):!board[i]):[];
  if(cells.length&&light(frame,cells,middle,now-litAt))moving=true;
  for(const [i,l] of glow.entries()){const u=during(l,GLOW,now);if(u>=1)continue;moving=true;if(u>=0)frame(i,l.color,l.color+Math.round(170*(1-u)).toString(16).padStart(2,'0'),view?0:press(i,now))}
  if(aimed()&&end!==null)frame(end,GROUNDS.burrow.color,GROUNDS.burrow.color+'60');
  const hub=!!see?.c&&joins(ruleOf(see.c)),joined=see&&field.ground[see.i]?.link;if(joined!==undefined&&joined!==null){strike(g,middle(see.i),middle(joined),1,GROUNDS.burrow.color);frame(joined,GROUNDS.burrow.color,GROUNDS.burrow.color+'40')}
  if(see){
    if(!hub){for(const j of see.covered)if(!see.hit.includes(j))frame(j,'#ffffff2e');for(const j of see.hit)frame(j,'#ffd23e','#ffd23e40')}
    if(see.c)breeding(frame,see.region.filter(j=>j!==see.i));
    frame(see.i,'#ffffff','#ffffff24');
  }
  if(tale)for(const [i,c,fill] of teller.lit(tale,now-tale.start))frame(i,c,fill,view?0:press(i,now));
  drawRoots(g,now,see);telling(teller.under);drawNews(g,now,true);if(busy?.piles)drawGround(g,now);
  if(view&&lit){ // what lies on the ground goes dark with the rest, and leaves the lit tiles
    g.globalCompositeOperation='destination-out';for(const i of lit)g.drawImage(keys[i],0,0,W,31,ox+left(i),oy+top(i)+press(i,now),W,31);
    g.globalCompositeOperation='source-atop';g.fillStyle='#0b0d11b0';g.fillRect(-20,-20,stage.width+40,stage.height+40);g.globalCompositeOperation='source-over';
  }
  if(busy?.sum?.i!==undefined)frame(busy.sum.i,'#ffffff','#ffffff24',press(busy.sum.i,now));
  if(view&&lit)for(const i of lit){const f=busy.focus.includes(i);frame(i,f?'#ffffff':'#ffd23e',f?'':'#ffd23e30')}
  const order=[...board.keys()].sort((a,b)=>top(a)-top(b)||a-b);
  // A small tree under the pointer shows through the taller ones in front of it.
  const small=see&&(c=>!c||c.dead||stageOf(c)<2)(board[see.i]),front=small?[...board.keys()].filter(j=>top(j)>top(see.i)&&top(j)-top(see.i)<=H&&Math.abs(left(j)-left(see.i))<W):[];
  const solid=view&&!view.sprites,off=(x,y)=>view?view.turn(x,y):[x,y]; // where a tree stands in its cell, also on a turned board
  const trees=i=>{
    const c=board[i]||(see?.i===i?see.ghost:null),d=dying[i],du=during(d,DIE[d?.how],now),out=during(gone[i],SINK,now);if(!c&&out>=1)return;
    const b=lean[i],bu=during(b,LEAN,now),bend=bu>0&&bu<1?Math.sin(Math.PI*easeOutCubic(bu)):0,bx=bend?Math.round(bend*b.to[0]):0,by=bend?Math.round(bend*b.to[1]):0,x=ox+left(i)+W/2+bx,dy=shift(i,now),y=oy+top(i)+H/2+dy+by,s=size(i,now),q=Math.sqrt(s);
    if(lift(i,now))column(g,i,-dy,now);if(bend)moving=true;
    const ink=img=>view&&lit&&!lit.has(i)?tinted(img,'#0b0d11',.69):img; // a flat sprite out of the spotlight, on the 3D board
    const shade=(t,w)=>{if(view)return view.shadow(i,{x:t.x,y:t.y,bx,by,up:-dy},w);g.fillStyle='#0000004d';g.fillRect(x+t.x-w+2,y+t.y-1,w*2,3);g.fillRect(x+t.x-w+4,y+t.y-2,w*2-4,5)};
    const spot=t=>({x:t.x,y:t.y,bx,by,up:-dy});
    if(du<1){ // the old trees fall first, then the stumps show
      moving=true;for(const t of clusterOf(d.was)){
        const late=d.how==='age'?clamp(du*1.25-.12*t.k):clamp(du);if(late<.7)shade(t,7);if(late>=1)continue;
        const [tx,ty]=off(t.x,t.y),seed=i+t.k;
        if(solid){view.dying(i,t.what,d.how,late,seed,spot(t));after.push(()=>dies[d.how](g,t.img,x+tx,y+ty,late,seed,false))}
        else dies[d.how](g,ink(t.img),x+tx,y+ty,late,seed);
      }
      if(du<STUMP[d.how])return;
    }
    if(!c){moving=true;for(const t of clusterOf(gone[i].was)){
      const [tx,ty]=off(t.x,t.y),u=clamp(out);
      if(solid){view.sinking(i,t.what,u,spot(t));after.push(()=>sink(g,t.img,x+tx,y+ty,u,false))}else sink(g,ink(t.img),x+tx,y+ty,u);
    }return}
    // Growing: the old trees duck, the new ones shoot up. A tree that gets old only loses its leaves.
    const w=grew[i],gu=during(w,GROW,now),fades=!c.dead&&stageOf(c)===3,was=gu<1?clusterOf(w.was):null,cluster=was&&gu<(fades?.5:DUCK)?was:clusterOf(c),fresh=c.at?now-c.at-DROP:1e9,ghost=!board[i];
    if(gu<1||fresh<400)moving=true;if(fresh<0)return;
    // Vines around the trees of this cell, while a Fig takes years.
    const tight=losing[i]?.find(l=>l.why==='strangle'&&now>=l.at&&now<l.at+LOSE),grip=tight?squeezed((now-tight.at)/LOSE):null;
    // On a turned board the trees of a cell stand in another order.
    // Over the stumps of a pointed cell the tree that died stands as a ghost.
    const all=c.dead&&see?.i===i?[...cluster,...clusterOf({...c,dead:false,age:2,worn:0}).map(t=>({...t,faint:true}))]:cluster;
    for(const t of view?[...all].sort((a,b)=>off(a.x,a.y)[1]-off(b.x,b.y)[1]):all){
      const since=now-born[i]-t.k*70;if(since<0){moving=true;continue}
      if(since<260)moving=true;
      const [sx,sy]=gu>=0&&gu<1&&!fades?t.k<was.length?spring(gu):rise((gu-DUCK)/(1-DUCK)-t.k*.06):fresh<400?rise(fresh/280-t.k*.16):[1,1-.07*bend];
      // The trees lag a little behind their key.
      const up=jump(since,240,5)+Math.round(Math.max(0,-press(i,now))*(.5+t.k%3*.25)),sway=gu>=0&&gu<1&&fades?Math.round(Math.sin(gu*30)):0;
      if(!t.faint)shade(t,c.dead?5:Math.max(4,[4,6,9,8][stageOf(c)]));
      const alpha=t.faint?.35:ghost?.8:front.includes(i)?.3:1;
      const [tx,ty]=off(t.x*q,t.y*q),bend2=sway+(grip?.shake??0),wide=s*sx*(grip?.sx??1),tall=s*sy*(grip?.sy??1),wind=()=>vines(g,t.img,x+tx+sway,y+ty-up,grip);
      if(solid){view.tree(i,t.what,{x:t.x*q,y:t.y*q,bx,by,up:up-dy,sway:bend2,sx:wide,sy:tall,alpha});if(grip)after.push(wind)}
      else{g.globalAlpha=alpha;stand(g,ink(t.img),x+tx+bend2,y+ty-up,wide,tall);g.globalAlpha=1;if(grip)wind()}
    }
  };
  order.forEach(trees);
  if(view){view.render(g);for(const f of after)f()}
  if(hybrid===2)for(const i of order){const c=board[i]||(see?.i===i?see.ghost:null);if(c&&!c.dead&&!(during(dying[i],DIE[dying[i]?.how],now)<1))badges(g,c,ox+left(i)+W/2,oy+top(i)+H/2+2+shift(i,now))}
  // Spotlight: everything goes dark, then the cells this moment is about are drawn again.
  if(!view&&lit){
    g.fillStyle='#0b0d11b0';g.fillRect(-20,-20,stage.width+40,stage.height+40);
    for(const i of order)if(lit.has(i)){g.drawImage(keys[i],0,0,W,31,ox+left(i),oy+top(i)+press(i,now),W,31);edge(g,ox+left(i),oy+top(i)+press(i,now),busy.focus.includes(i)?'#ffffff':'#ffd23e',busy.focus.includes(i)?'':'#ffd23e30');trees(i)}
  }
  // On each cell the signs of what happens there.
  if(see?.c)hearts(g,see.pairs,middle); // a heart: a child this year. Faint: once both are grown
  if(see?.c&&!hub)for(const [j,names] of see.acts){const list=doesOf(see.c.genome).filter(x=>names.includes(x.name));list.forEach((x,k)=>icon(g,x.sign,ox+left(j)+W/2+k*12-(list.length-1)*6,oy+top(j)+H/2+5))}
  // Years of life: of the pointed tree and those its rule changes. In a turn: of every tree that is losing some.
  const years=(i,c,losses,taken)=>strip(g,c,ox+left(i)+W/2,oy+top(i)+H-5+shift(i,now),losses,taken);
  const shown=new Set(see?.c?[see.i,...see.hit]:[]);if(!busy)for(const i of kept.keys())shown.add(i);
  for(const i of shown){const c=board[i]??see?.ghost;if(c&&!c.dead)years(i,c,undefined,busy?undefined:kept.get(i))}
  for(const [i,list] of losing.entries())if(list&&board[i]&&!board[i].dead&&now>=list[0].at&&now<list.at(-1).at+LOSE+260)years(i,board[i],list.map(l=>({...l,u:(now-l.at)/LOSE})));
  for(let k=fx.length-1;k>=0;k--)if(now-fx[k].at>=fx[k].len)fx.splice(k,1);
  const pictures=under=>{for(const f of fx)if(f.under===under&&now>=f.at)f.draw(g,(now-f.at)/f.len)};
  if(aimed()&&quest.offers[pick.plant]==='memory')field.past.forEach((n,i)=>{if(n){const [x,y]=middle(i);number(g,String(n),[x,y-6],20)}}); // the years Memory would count
  drawNews(g,now,false);pictures(true);if(busy?.piles)drawPiles(g,now);if(busy)drawSum(g,now);telling(teller.over);telling(teller.payIn);pictures(false);
  g.restore();
  if(view){g.globalCompositeOperation='destination-over';g.fillStyle=lit?'#0e1015':'#16181d';g.fillRect(0,0,stage.width,stage.height);g.globalCompositeOperation='source-over'}
  if(moving||busy||fx.length||q<1||held>=0||struck.some(s=>s&&now-s.at<STRIKE))request();
}
function request(){if(!queued){queued=true;requestAnimationFrame(paint)}}

// ---------- play ----------
const title=c=>kinds[c.s].name+(c.gift===null?'':' × '+kinds[c.gift].name),upper=t=>t[0].toUpperCase()+t.slice(1);
const waits=c=>ruleOf(c).when.every?c.wait:0;
// The rule as it works there: on Sunny the clock is a year shorter.
const onSunny=(t,i)=>kindAt(i)==='sunny'&&ruleOf(t).when.every>1?{...t,genome:{...t.genome,rules:t.genome.rules.map(r=>({...r,when:{...r.when,every:r.when.every-1}}))}}:t;
const dirt=i=>(kindAt(i)?soil[i]?'Soil':'No soil':(['Dry','Good'][level(i)]??'Rich')+' dirt')+(soil[i]?', +'+short(soil[i]/4)+'×':'');
function card(){
  // The card under the pointer, the pointed cell, or the card that is about to be planted.
  const over=cards&&hover!==null&&hover!==pick.plant?hand.find(deck,hover):null,see=busy||over?null:plan(),box=$('card'),c=see&&board[see.i],t=see?see.c:!busy&&cards?current():null;
  overCard(over);
  box.hidden=!t&&!see;box.classList.toggle('cell',!!see);box.classList.remove('tight');const put=(id,t,html)=>{const e=$(id);if(e.told!==t){e.told=t;if(html)e.innerHTML=t;else e.textContent=t}e.hidden=!t};
  showDemo(t);showKids(see?.mates||[],see?.i);showParts(t);put('later','');put('lost','');const under=see&&kindAt(see.i);put('ground',under?wordHtml(under)+GROUNDS[under].text+(under==='memory'?' '+upper(many(field.past[see.i],'year'))+' so far.':''):'',true);if(!t&&!see)return;
  if(!t&&!c){put('name','Free cell');put('does',cards&&!offered()?'Pick a card, then plant it here.':'');put('sign','');put('when',dirt(see.i)+'.');return}
  if(c?.dead){put('name','Dead '+title(c));put('does','It lived '+many(c.lived,'year')+'. It blocks this cell '+(c.stood?'until next year':'for two more years')+', if nothing clears it.'+(c.lost?' Of its '+c.genome.lifespan+' years, '+causes(c.lost)+'.':''));put('when','');put('sign','');return}
  const w=waits(t);put('name',title(t));put('does',marked(upper(sentence(see?onSunny(t,see.i):t))+'.'),true);
  if(!see){put('sign',idle(t)?NOTHING:'');$('mark').hidden=true;return put('when','Lives '+many(t.genome.lifespan,'year')+'. '+(hand.sleeps(deck,t.id)?ASLEEP:'Point at a free cell to see what it changes.'))}
  const years=c&&Math.ceil(lifeLeft(c)-1e-9);
  put('when',(c?upper(stageNames[stageOf(c)])+', '+many(years,'more year')+' to live':'Tap to plant')+'. '+(c&&w?(w<2?'Acts next year. ':'Acts in '+w+' years. '):'')+dirt(see.i)+'.');
  const told=doesOf(t.genome).map(x=>[x,[...see.acts].filter(([,l])=>l.includes(x.name)).map(([j])=>j)]).filter(([,cells])=>cells.length),there=j=>j===see.i?see.c:board[j];
  const named=cells=>cells.map(j=>there(j)?title(there(j)):''),cost=j=>see.mates?.length?null:{mine:birthPrice(t),theirs:birthPrice(there(j)),dead:there(j).dead};
  put('sign',told.map(([x,cells])=>meaning[x.sign](cells.length,x.size,named(cells),x.sign==='child'?cost(cells[0]):null,joins(ruleOf(t)))).join('. ')||'Changes nothing yet');
  if(c?.lost)put('lost','Lost so far: '+lostTo(c.lost)+'.');
  const later=see.later??[];if(later.length){const names=later.map(l=>'the '+title(board[l.j]));put('later','Later children with '+(names.length>3?names.length+' neighbors':names.join(', '))+', first in '+many(Math.min(...later.map(l=>l.years)),'year')+'. Each birth costs it '+many(birthPrice(t),'year')+'.')}
  $('mark').hidden=!told.length;if(told.length)$('mark').src=marks[told[0][0].sign];
  box.classList.toggle('tight',box.scrollHeight>box.clientHeight);
}
// The rule of a card opens right above it (window.js). Once picked it stands at the side, to make room for the plan.
const NOTHING='This mix can do nothing to any of the 14 kinds',ASLEEP='Born this year. It can be planted or absorbed next year.';
const opener=infoWindow($('info'),{clock:()=>clock(),calm:()=>calm.matches,tick:()=>{if(navigator.userActivation?.hasBeenActive)thock(8,.4)}});let openedAs='';
function overCard(c){
  const key=c?[c.id,skin,hybrid].join():'';if(key===openedAs)return;openedAs=key;if(!c)return opener.hide();
  const e=slot(c.id),info=$('info');opener.show(c,e,{note:hand.sleeps(deck,c.id)?ASLEEP:idle(c)?NOTHING+'.':'',rate,place(){
    const r=e.querySelector('.face').getBoundingClientRect(),w=info.offsetWidth;info.style.setProperty('--foot',innerHeight-r.top+18+'px');info.style.left=Math.max(12,Math.min(innerWidth-w-12,r.left+(r.width-w)/2))+'px'}});
}
const say=t=>{$('say').textContent=t};
// ---------- cards ----------
let deck=hand.open(1),cards=true,hover=null;
// What the player has chosen (pick.js): the tree and the cards it absorbs, or an offer of the shop by its name in run.js and the cards that pay for it. For a ground the cell comes last.
let pick=NONE;const offered=()=>typeof pick.plant==='string',aimed=()=>pick.plant==='plain'||pick.plant==='special',need=()=>offered()?runs.priceOf(quest,pick.plant):hand.cost(deck),full=()=>ready(pick,need()),letGo=()=>{pick=NONE;end=null};
let kids=new Map(),coming=new Set(); // the card of each child of the last move, and which of them are still on their way
const tree=({s,gift,genome})=>({s,gift,genome}),current=()=>cards?hand.find(deck,pick.plant):pure(chosen);
const slot=id=>$('bar').querySelector('[data-id="'+id+'"]'),middleOf=e=>{const b=e.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]};
// The parts of the rule. With an ability from another kind it also says who gave each one.
let partsOf='';
function showParts(t){
  const key=t?JSON.stringify([t.s,t.gift,t.genome]):'';$('parts').hidden=!t;if(key===partsOf)return;partsOf=key;
  $('parts').innerHTML=!t?'':parts(t).map(p=>'<span title="'+p.part+'"><img alt="'+p.part+'" src="'+p.img.toDataURL()+'">'+(p.size?'<b>'+p.size+'</b>':'')+(p.luck?'<img class="drift" alt="'+(p.luck>0?'more':'less')+'" src="'+arrows[p.luck].toDataURL()+'">':'')+(p.kind!=null?'<img class="who" alt="'+kinds[p.kind].name+'" src="'+mini(p.kind).toDataURL()+'">':'')+'</span>').join('');
}
// What this year's births take from the pointed tree and its partner.
const price=([pair],i)=>i===undefined||!pair?'':'<small>The birth costs it '+many(birthPrice(board[i]),'year')+', the '+title(board[pair[0]===i?pair[1]:pair[0]])+' '+short(birthPrice(board[pair[0]===i?pair[1]:pair[0]]))+'.</small>';
// The children two trees can have at the end of this year. They stand in the place of the small board.
let kidsOf='';
function showKids(mates,i){
  const key=mates.join('/')+':'+i+hybrid+past.length;$('kids').hidden=!mates.length;if(mates.length)$('demo').hidden=true;if(key===kidsOf)return;kidsOf=key;
  const all=new Map(mates.flatMap(([a,b])=>childrenOf(board[a],board[b])).map(c=>[title(c),c]));
  $('kids').innerHTML='<b>One of these</b>'+price(mates,i)+[...all.values()].slice(0,4).map(c=>'<span class="kid" title="'+title(c)+'"><img alt="" src="'+portrait(c).toDataURL()+'"><i>'+doesOf(c.genome).map(x=>'<img alt="'+x.sign+'" src="'+marks[x.sign]+'">').join('')+'</i></span>').join('');
}
const demoPen=$('demo').getContext('2d');let demoOf='',demoCell=null,demoFrom=0,playing=false;
function showDemo(t){
  const key=t?JSON.stringify([t.s,t.gift,t.genome,hybrid]):'';$('demo').hidden=!t;if(key===demoOf)return;demoOf=key;demoCell=t;demoFrom=clock();
  if(t){[$('demo').width,$('demo').height]=demoSize(t);if(calm.matches)demo(demoPen,t,still(t));else if(!playing){playing=true;playDemo()}}
}
function playDemo(){if(!demoOf){playing=false;return}demo(demoPen,demoCell,clock()-demoFrom);requestAnimationFrame(playDemo)}
// The bar is built again only when a card comes or goes, so a card stays under the pointer.
// Card styles are won in runs and kept in this browser. 0 = the plain card, always there.
let skin=0,owned=[0],won=0;const SAVED='forest-bloom-card-styles',saveStyles=()=>{try{localStorage.setItem(SAVED,JSON.stringify({owned,skin}))}catch{}};
try{const s=JSON.parse(localStorage.getItem(SAVED));if(s){owned=skins.map((_,k)=>k).filter(k=>!k||s.owned?.includes(k));skin=owned.includes(s.skin)?s.skin:0}}catch{}
const wear=k=>{if(!owned.includes(k))return;skin=k;saveStyles();thock(7);update()};
let built='',worn='',told='',litAt=-1e9,way=0;const zz=asleep.toDataURL(),faces=new Map();
const faceOf=(c,bred)=>{const key=JSON.stringify([c.s,c.gift,c.genome,c.by?.map(p=>p.s),bred,bred&&way,hybrid,skin]);if(!faces.has(key))faces.set(key,(skin?skins[skin].front(c,bred):face(c,bred,way)).toDataURL());return faces.get(key)};
$('pile').querySelector('img').src=backs().toDataURL();$('bar').style.setProperty('--glint','url('+glint().toDataURL()+')');
// One fan in the middle of the window: first the dealt cards, a small gap, then the bred ones. They overlap only as far as they must
// to leave the panel at the side free. Absorbed cards stand behind the tree (pay-marks.js).
function spread(){
  const w=$('row').querySelector('.card')?.offsetWidth,side=$('side').getBoundingClientRect(),wide=side.left>innerWidth/2;if(!w)return;
  fan($('row'),pick,need(),'tuck',{room:wide?2*side.left-innerWidth-w*.4:innerWidth-24-$('pile').offsetWidth*1.44,least:wide?.12:.24,store:$('store').firstElementChild});
}
addEventListener('resize',spread);
// Large numbers need a second row at the top. What stands below it moves down.
new ResizeObserver(()=>document.body.style.setProperty('--turn',$('turn').offsetHeight+'px')).observe($('turn'));
function bar(){
  $('trees').hidden=cards;$('bar').hidden=!cards;[...$('deck').children].forEach((b,k)=>b.setAttribute('aria-pressed',String(cards===!k)));
  $('age').textContent=deck.year;$('best').textContent=big(best);
  const key=JSON.stringify([game,deck.hand.map(c=>c?.id),deck.store.map(c=>c.id),hybrid,way,skin]),n=need(),marks=key+JSON.stringify([pick,n]);$('row').dataset.way=skin?0:way;$('row').dataset.skin=skins[skin].key;
  if(marks!==worn){
    const fresh=key!==built,change=()=>{if(fresh)deal();mark($('row'),pick,n,'tuck',id=>hand.find(deck,id));spread()};built=key;worn=marks;
    if(calm.matches)change();else slide($('row'),change,(fresh?240:170)/rate);
  }
  for(const e of $('bar').querySelectorAll('[data-id]'))for(const [name,yes] of [['coming',coming.has(+e.dataset.id)],['sleeps',hand.sleeps(deck,+e.dataset.id)]])if(e.classList.contains(name)!==yes)e.classList.toggle(name,yes);
  $('hand').classList.toggle('wait',!!busy?.deal);
  // All places full, with other cards than before: tell it once.
  const on=cards&&full(),now=on?pick.plant+':'+pick.paid:'';document.body.classList.toggle('ready',on);if(now===told)return;told=now;litAt=on&&!calm.matches?clock()+WAIT:-1e9;
  if(on&&!calm.matches){snap(offered()?$('shop').querySelector('.chosen'):slot(pick.plant),offered()?[]:pick.paid.map(slot),rate);[12,19].forEach((note,k)=>setTimeout(thock,(WAIT+k*70)/rate,note,.8))}
}
function deal(){
  const had=document.activeElement?.closest?.('[data-id]')?.dataset.id,name=(c,bred)=>bred&&c.gift!==null?'<b class="two"><i>'+kinds[c.s].name+'</i><i>'+kinds[c.gift].name+'</i></b>':'<b>'+kinds[c.s].name+'</b>';
  // The cards a target pays have no parents: they look like dealt ones, in the store.
  const one=(c,k,bred=k<0&&!!c.by)=>'<div class="card'+(bred?' bred':'')+'" data-id="'+c.id+'" style="--d:'+-(c.id*7%10)*.34+'s"><button aria-label="'+title(c)+(bred?', bred by your trees':k<0?', a reward':', dealt at random')+'"><img class="face" alt="" draggable="false" src="'+faceOf(c,bred)+'">'+name(c,bred)+(k<0?'':'<kbd>'+'QWET'[k]+'</kbd>')+'</button>'
    +(k<0?'<img class="zz" alt="" draggable="false" src="'+zz+'">':'')+'</div>';
  $('hand').innerHTML=deck.hand.map((c,k)=>c?one(c,k):'').join('');$('store').innerHTML=deck.store.map(c=>one(c,-1)).join('');
  if(had)slot(had)?.querySelector('button').focus();
}
// Every choice of the player goes through here.
function choosing(next){pick=next;end=null;hover=null;panel();update();advise()}
// What to do next, in words.
function advise(){
  if(busy)return;if(shut()&&!offered())return say('Click an offer, then the cards that pay for it.');
  say(!offered()||!full()?hint(pick,need(),hand.payable(deck,offered()?null:pick.plant).length):aimed()?'Tap a cell. Dark ones gain nothing now.':pick.plant==='remove'?'Click the tree that goes.':'Click the offer again to buy it.');
}
const shiver=(e,by)=>{if(!calm.matches)e?.animate(by.map(x=>({translate:x+'px'})),{duration:300/rate})},NO=[0,-7,6,-4,2,0];
function refuse(){thock(-9);advise();for(const e of document.querySelectorAll('.slots'))shiver(e,NO)}
function take(id){
  const c=hand.find(deck,id);if(!c||shut()&&quest.state!=='shop')return;
  if(hand.sleeps(deck,id)){thock(-9);say(ASLEEP);shiver(slot(id),NO);hover=id;return card()} // it can be looked at
  if(shut()&&!offered()){thock(-9);return advise()}
  thock(c.s);locked=-1;choosing(click(pick,id,need()));
}
function update(){document.body.classList.toggle('telling',!!busy);$('undo').disabled=!past.length;$('year').disabled=shut();$('deck').hidden=!!quest;document.body.classList.toggle('inrun',!!quest);$('run').firstChild.textContent=quest?'New ':'Start ';goal();$('again').disabled=!last&&!!(past.length||game);$('again').textContent=last||past.length||game?'Replay':'Example';bar();card();request()}
const many=(n,one)=>n+' '+(n===1?one:one+(/(ch|x|s)$/.test(one)?'es':'s')),alive=b=>b.filter(c=>c&&!c.dead).length,big=n=>n.toLocaleString('en-US'),short=v=>String(Math.round(v*100)/100);
// ---------- telling a result, with the feel of the keycap demo ----------
// story() says what happened. cuesOf() puts it on a clock. begin() does one cue: board, list, sound and picture.
// With reduced motion nothing moves, so the list tells the score.
let look=looks.findIndex(l=>l.tell===4),last=null,feed=SPARKS[0]; // feed = how an event reaches the trees that hear it (event-beats.js). '' = as before: a flash and lightning, with no word of who called
const FEEDS='forest-bloom-events';try{const s=localStorage.getItem(FEEDS);if(s===''||SPARKS.includes(s))feed=s}catch{}
const listed=()=>calm.matches||!!looks[look].list;
let sound=true;const thock=keySound(()=>sound),audio=scoreAudio(thock);
const middle=i=>[ox+left(i)+W/2,oy+top(i)+H/2],art=sparkArt(middle,N);
// The score styles of the study page. They count from the middle of the board, 68 pixels above its back corner. The board may step aside for a panel.
const how={look:4,way:-1,thick:4,style:3},HEAD=68,home0=()=>[ox+W/2,oy-HEAD];let aside=[0,0],roof=0; // roof = the lower edge of the buttons
const teller=scoreArt({g:pen,N,middle:i=>{const [x,y]=middle(i),[a,b]=home0();return [x-a,y-b]},turn:(x,y)=>view?view.turn(x,y):[x,y],
  goal:()=>{const [x,y]=home(),[a,b]=home0();return [x-a-aside[0],y-b-aside[1]]},
  receiptAt:()=>[stage.width-RW-6-home0()[0]-aside[0],roof+6-home0()[1]],boxesAt:()=>Math.max(20,roof+20-home0()[1]-aside[1]),mapWide:()=>stage.width-12,mapAt:()=>[188-home0()[0],roof+2-home0()[1]-aside[1]],
  keep:(x,y,z,w,side)=>{const [a,b]=home0(),l=x-(side>0?w:side<0?0:w/2),least=4-a-aside[0],most=stage.width-4-w-a-aside[0];return [x+Math.max(least,Math.min(most,l))-l,Math.max(y,roof+4*z+3-b-aside[1])]}},how);
// The lower edge of the buttons, and of the style row where it lies over the board.
const lowest=()=>{const s=stage.getBoundingClientRect();return Math.max(0,...['turn','try'].map(id=>$(id).getBoundingClientRect()).filter(b=>b.height&&b.left<s.right).map(b=>(b.bottom-s.top)*stage.height/s.height))};
// How far the board steps aside: left for the receipt, down for what stands above it.
function stepAside(now){
  const c=busy?.tale;if(!c)return [0,0];
  const t=now-c.start,k=easeInOutCubic(clamp((t-(c.tell===3?c.wakes(0):470)+180)/260))*(1-easeInOutCubic(clamp((t-c.time.leave)/240)));
  const down=c.tell===1||c.tell===3?Math.max(0,Math.min(stage.height-(oy+N*H+CLIFF+4),roof+(c.tell===3?72:52)-oy)):0,side=c.tell===0?-Math.max(0,Math.min(ox+W/2-N*W/2-4,ox+W/2+N*W/2-(stage.width-RW-12))):0;
  return [Math.round(side*k),Math.round(down*k)];
}
const POP=130,FLY=270,SMASH=190,PAY=1150;
// One line of the list. id = keep changing the same line.
function line(id,mark,text,value,cls=''){
  if(!listed())return document.createElement('li'); // the looks without words keep no list
  let li=id&&$('story').querySelector('[data-id="'+id+'"]');
  if(!li){li=document.createElement('li');li.innerHTML='<img alt="" width="22" height="22"><span></span><b></b>';if(id)li.dataset.id=id;$('story').append(li)}
  li.className=cls;const [img,span,b]=li.children;img.hidden=!mark;if(mark)img.src=marks[mark];span.textContent=text;b.textContent=value;return li;
}
const setScore=n=>{shown=n;$('total').textContent=big(Math.round(n));goal()};
const nameAt=i=>busy.names[i];
const reason=p=>p.name==='ground'?GROUNDS[p.kind].name:p.name==='boost'?nameAt(p.from):(p.add>.25?'rich':'good')+' dirt';
const formula=(b,n)=>nameAt(b.i)+' 1×'+b.parts.slice(0,n).map(p=>' +'+short(p.add)+' '+reason(p)).join('');
// The sum line stays last.
const sumLine=(id,text,value,cls='sum')=>{const li=line('sum'+id,'',text,value,cls);if(li.nextSibling)$('story').append(li)};
const namesOf=b=>b.map(c=>c?title(c):'');
let names=namesOf(board);

function cuesOf(steps,first,start,planted=-1){
  const list=[],silent=!listed(),laid=new Map();let t=start,rank=0,id=0,before=first,stay=0;
  const add=(at,type,more={})=>list.push({at,type,...more});
  // A child: its parents lean together, the seed pops up and flies home. The next pair starts before the first is done.
  // What a birth costs its parents is told with it. The simulator lists the prices in the order of the births.
  // All births of a year get two seconds at most.
  const {land,gap}=birthClock(steps);
  const breedAt=(b,at,items)=>{add(at,'breed',{b,land});add(at+land*.2,'lose',{why:'birth',items});add(at+land*.42,'seed',{b,rank:rank++%12});add(at+land,'home',{b,rank:rank%12})};
  const breed=(list,cost)=>{for(const b of list){breedAt(b,t,cost.get(b));t+=gap}if(list.length)t+=land-gap};
  // A score style of the study page: the whole step is laid out first, its clock starts at 470 with the first number.
  const taleCues=(step,before,at,card)=>{
    const start=t-470,tell=looks[look].tell;how.look=tell;how.feed=feed;const lay=new Map(laid);
    const c=teller.build({before,fires:step.fires,planted:card,gained:step.gained,waves:0},{wakes:w=>at[w]-start,grows:w=>(feed==='root'?t:at[w])-start,laid:(a,b)=>lay.has(a+','+b)?lay.get(a+','+b)-start:undefined}),panel=tell===0||tell===3;let sum=0;
    c.start=start;c.tell=tell;c.time.leave=c.time.land+(panel?350:0);add(at[0],'tale',{c});add(t,'unweb');
    for(const h of c.hits)add(start+h.at,'knock',h);for(const s of c.cues)add(start+s.at,'note',s);for(const w of c.whys)add(start+w.at,'why',w);
    for(const p of c.pays){const now=Math.round(p.v);add(start+p.at,'cash',{n:now-sum});sum=now}
    stay=start+c.time.leave+250;t=start+(tell===0?c.time.leave:c.time.falls);
  };
  steps.forEach((step,n)=>{const wakes=[];laid.clear(); // laid = when the news from one cell to another had arrived, for the crumbs that the points eat
    if(step.worked.length)add(t,'works',{cells:step.worked});
    const fresh=f=>step.births.filter(b=>f(b)&&!shown.has(b)),late=()=>fresh(b=>b.free),own=()=>fresh(b=>b.forced&&!b.free),side=step.births.filter(b=>!b.forced);let fell=false;const paid=step.paid.filter(p=>p.why==='birth'),prices=new Map(step.births.map(b=>[b,paid.splice(0,b.free?0:b.back?1:2)]));
    const shown=new Set(); // deaths, clearings and births that were told inside the chain, because a tree heard them
    // Years taken by a tree: all that one tree takes together. What kills is told with the death.
    const takes=why=>{
      const deadly=p=>step.deaths.some(d=>d.i===p.i&&d.how===(why==='toll'?'toll':'kill')&&d.by[0]===p.by),list=step.paid.filter(p=>p.why===why&&!deadly(p)),by=[...new Set(list.map(p=>p.by))];
      by.forEach((k,n)=>add(t+n*90,'lose',{why,by:k,items:list.filter(p=>p.by===k)}));if(by.length)t+=LOSE+(by.length-1)*90;
    };
    let taken=false;const take=()=>{if(!taken){taken=true;takes('strangle');takes('toll')}};
    // Dead trees that are cleared go down before anything else is told, and a seed that comes back rises from there.
    let swept=false;const sweep=()=>{if(swept)return;swept=true;const list=step.cleared.filter(c=>!shown.has(c));list.forEach((c,k)=>add(t+k*90,'clear',c));if(list.length)t+=SWEEP*.8+(list.length-1)*90};
    const beats=story(step,before).filter(b=>!silent||!['pay','times','close'].includes(b.type)),source=beats.find(b=>b.type==='wake'&&!b.wave)?.cells[0]??0;
    // What a tree heard is shown right before its news. Gives the time until the news can leave.
    const fall=d=>{const b={type:'death',how:d.how,cells:[d.i],by:d.by,add:Math.round(d.add)},ms=DIE[d.how]*STUMP[d.how];shown.add(d);add(t,'fall',{b,early:0});add(t+ms,'thud',{b});return ms};
    const cause=(m,w)=>{
      if(!w)return 0;const here=x=>!shown.has(x)&&m.from.includes(x.i),dead=()=>step.deaths.find(d=>d.how!=='age'&&here(d));
      if(m.key==='death'){const d=dead();return d?fall(d):0}
      if(m.key==='birth'){const b=step.births.find(b=>b.forced&&!shown.has(b)&&b.by.every(i=>m.from.includes(i)));if(!b)return 0;shown.add(b);breedAt(b,t,prices.get(b));return land*.42}
      if(m.key==='cleared'){const c=step.cleared.find(here);if(!c)return 0;const d=dead(),wait=d?fall(d)+80:0;shown.add(c);add(t+wait,'clear',c);return wait+SWEEP*.7}
      return 0;
    };
    // One wave: causes, light to the listeners, their icons. The next wave starts as the last one reacts, and each wave is a little faster.
    let marks=[];const quit=at=>{for(const b of marks)b.ms=Math.min(b.ms,at-b.at);marks=marks.filter(b=>b.ms>0)};
    const tellWave=w=>{
      const own=[...new Set(step.fires.filter(f=>f.wave===w&&!f.source.length).map(f=>f.i))],k=Math.max(.65,1-.07*w);let end=t;
      if(own.length){add(t,'stir',{cells:own,woken:false,rank:0,web:null});end+=230}
      const news=heardIn(step.fires,w).map(m=>{const at=t+cause(m,w);return {m,at,beats:newsOf(feed,m).beats.map(b=>({...b,at:at+b.at*k,ms:b.ms*k,...b.grow&&{grow:b.grow*k}}))}});
      if(news.length)quit(Math.min(...news.map(n=>n.at))); // old marks leave when newer news starts
      const hops=news.flatMap(n=>n.beats.filter(b=>b.kind==='hop').map(b=>({...b,key:n.m.key}))).sort((a,b)=>a.at-b.at);
      for(const {m,at,beats} of news){add(at,'news',{m,beats:beats.filter(b=>b.kind!=='hop')});marks.push(...beats.filter(b=>b.kind!=='hop'));if(m.from.length===1)for(const b of beats)if(b.kind==='road')laid.set(m.from[0]+','+b.to,b.at+b.grow)}
      hops.forEach((b,n)=>add(b.at,'hear',{i:b.i,key:b.key,rank:!n?Math.min(12,2*w):feed==='queue'?Math.min(12,2*w+n):-1}));
      t=Math.max(end,...hops.map(b=>b.at+220*k));
    };
    for(const b of beats){
      if(b.type==='wake')wakes[b.wave]=t;
      if(b.type==='wake'&&feed){tellWave(b.wave);if(!step.fires.some(f=>f.wave>b.wave)){t+=180;quit(t)}continue}
      if(b.type==='death'&&step.deaths.some(d=>shown.has(d)&&d.i===b.cells[0]&&d.how===b.how))continue;
      if(b.type!=='wake')sweep();
      if(b.type==='wake'){ // a ripple through the keys, away from the first tree
        const far=i=>b.wave?Math.max(Math.abs(i%N-source%N),Math.abs(Math.floor(i/N)-Math.floor(source/N))):0,rings=[...new Set(b.cells.map(far))].sort((a,c)=>a-c);
        for(const [k,d] of rings.entries())add(t+k*62,'stir',{cells:b.cells.filter(i=>far(i)===d),woken:!!b.wave,rank:k,web:b.wave&&!k&&before[source]&&ruleOf(before[source]).reach.roots?{i:source,...reachOf(before,source)}:null});
        t+=(rings.length-1)*62+230;
      }else if(silent&&b.type==='total'&&looks[look].tell!==undefined)taleCues(step,before,wakes,n?-1:planted);
      else if(silent&&b.type==='total')t=flowCues(add,step,before,t,b.add);
      else if(b.type==='pay'){ // tree by tree, faster and higher each time
        let part=0,sum=b.sum-b.add;
        b.cells.forEach((c,k)=>{
          part+=c.n;sum+=c.n;
          if(c.n)add(t,'pop',{i:c.i,n:c.n,into:b.into,rank});
          add(t+POP+FLY,'land',{id,s:b.s,count:k+1,part,sum,n:c.n,into:b.into,rank});
          if(c.n){t+=Math.max(105,215-rank*11);rank++}
        });
      }else if(b.type==='times'){
        t+=POP+FLY+120;add(t,'ready',{b,id});t+=120;
        b.parts.forEach((p,k)=>{add(t,'send',{b,p});add(t+150,'snap',{b,id,n:k+1,rank:rank++});t+=k?250:310});
        t+=130;add(t,'close',{});add(t+SMASH,'smash',{b,id,rank});t+=SMASH+430;id++;
      }else if(b.type==='close'){t+=POP+FLY+240;id++}
      else if(b.type==='total'){
        if(list.at(-1)?.type==='land')t+=POP+FLY+200;
        add(t,'payout',{n:b.add});add(t+PAY*.2,'boom',{n:b.add});add(t+PAY*.82,'cash',{n:b.add});t+=PAY+60;id++;
      }else{
        take();if(!fell){fell=true;breed(own(),prices)}
        const early=b.how==='age'?b.cells.filter(i=>step.board[i]?.dead&&step.board[i].lived<step.board[i].genome.lifespan).length:0;
        add(t,'fall',{b,early});add(t+DIE[b.how]*STUMP[b.how],'thud',{b});t+={age:560,kill:600,toll:380}[b.how];
      }
    }
    sweep();take();if(fell)t+=260;else breed(own(),prices);breed(late(),prices);breed(side,prices);
    t=Math.max(t,stay)+(steps[n+1]?200:0);add(t,'board',{board:step.board,soil:step.soil,past:step.past});before=step.board;
  });
  return list.sort((a,b)=>a.at-b.at);
}
// The color and the sign of what makes a sum bigger.
const tone=p=>p.name==='ground'?GROUNDS[p.kind].color:p.name==='dirt'?'#7fd2ff':'#ff9a3c',badge=(g,p,x,y)=>p.name==='ground'?sign(g,p.kind,x,y):icon(g,{dirt:'feed',boost:'boost',wake:'wake'}[p.name],x,y);
// Where the running sum stands: over the tree that collects, or over the back corner.
const seat=i=>i===undefined?[ox+W/2,Math.max(16,oy-24)]:(([x,y])=>[Math.max(56,Math.min(stage.width-56,x)),Math.max(16,y-44)])(middle(i));
// quiet = only the outcome: after a skip, or with reduced motion.
function begin(c,now,quiet){
  const play=(...a)=>{if(!quiet)audio.hit(...a)},knock=(...a)=>{if(!quiet)hit(...a)},show=(...a)=>{if(!quiet)effect(now,...a)},jolt=f=>{if(!quiet)shake(now,f)};
  const {b}=c;
  if(c.type==='plant'){
    knock(c.i,now,1.4);jolt(4);play('snap',0,1);show(420,(g,u)=>dust(g,middle(c.i),u),true);show(380,(g,u)=>burst(g,middle(c.i),u,1.3,['#69a04b','#abd16e','#fffdf2']));
  }else if(c.type==='tale'){roof=lowest();busy.tale=c.c
  }else if(c.type==='unweb')busy.web=null;
  else if(c.type==='knock')knock(c.i,now,c.force,c.color);
  else if(c.type==='note')play(c.kind,c.rank,.6);
  else if(c.type==='why')show(420,(g,u)=>{const [x,y]=middle(c.p.from);badge(g,c.p,x-22,y+4-Math.round(10*easeOutCubic(u)))});
  else if(c.type==='works'){if(!quiet)for(const i of c.cells)glow[i]={at:now,color:GROUNDS[kindAt(i)].color}
  }else if(c.type==='stir'){
    if(c.web&&!looks[look].roots)busy.web=c.web;
    for(const i of c.cells){knock(i,now,.7,c.woken?'#8fe9ff':'#ffffff');if(c.woken)show(300,(g,u)=>{const [x,y]=middle(i);icon(g,'wake',x,y-26-Math.round(8*easeOutCubic(u)))})}
    play('activate',c.rank,.5);
  }else if(c.type==='news'){if(!quiet)busy.news.push(c);
  }else if(c.type==='hear'){knock(c.i,now,.8,EVENTS[c.key].color);if(c.rank>=0)play('score',c.rank,.5)
  }else if(c.type==='pop'){
    knock(c.i,now,.9,'#ffd23e');play('score',c.rank,.5);
    const text='+'+c.n;show(POP+FLY,(g,u)=>{
      const ms=u*(POP+FLY),[x,y]=middle(c.i);
      if(ms<POP)number(g,text,[x,y-22],12*(1+.8*(1-easeOutCubic(ms/POP))),'gain');else slam(g,[x,y-22],seat(c.into),(ms-POP)/FLY,text,12);
    });
  }else if(c.type==='land'){
    line('kind'+c.id+'-'+c.s,'points',many(c.count,kinds[c.s].name),'+'+big(c.part));sumLine(c.id,'Together',big(c.sum));
    busy.sum={i:c.into,value:c.sum,at:now,tone:'gain'};
    if(c.n){if(c.into!==undefined)knock(c.into,now,.75,'#62ffde');play('return',c.rank,.6);jolt(2.5);const p=seat(c.into);show(300,(g,u)=>burst(g,[p[0],p[1]+4],u,.8),true)}
  }else if(c.type==='ready'){line('why'+c.id,'boost',formula(b,0),'');sumLine(c.id,'Together',big(b.sum));busy.sum={i:b.i,...busy.sum,value:b.sum,at:busy.sum?.at??now};busy.piles?.delete(b.i);busy.mult={value:1,at:now};play('attach',0,1)}
  else if(c.type==='send'){
    knock(c.p.from,now,1.1,'#ff9a3c');const from=c.p.from;
    show(150,(g,u)=>{const [x,y]=middle(from),[a,d]=seat(b.i);ribbon(g,[x,y-8],[a-18,d],u,14,'#ff9a3c')});
    show(420,g=>{const [x,y]=middle(from);badge(g,c.p,x,y+4)});
  }else if(c.type==='snap'){
    line('why'+c.id,'boost',formula(b,c.n),'');sumLine(c.id,'Together',big(b.sum));
    busy.mult={value:1+b.parts.slice(0,c.n).reduce((a,p)=>a+p.add,0),at:now};play('attach',c.rank,1);play('snap',c.rank,1);jolt(2);
  }else if(c.type==='close'){if(busy.mult)busy.merge=now}
  else if(c.type==='smash'){
    line('why'+c.id,'boost',formula(b,b.parts.length),'');sumLine(c.id,big(b.sum)+' × '+short(b.own),'= '+big(b.result));
    busy.sum={i:b.i,value:b.result,at:now,tone:'total'};busy.mult=busy.merge=null;
    if(busy.piles){busy.sum=null;pile(b.i,b.result,now,'boost',true)}
    knock(b.i,now,1.5,'#ffd23e');play('boost',c.rank,1);jolt(9);const p=seat(b.i);show(480,(g,u)=>burst(g,p,u,1.9),true);
  }else if(c.type==='payout'){
    const last=$('story').querySelector('li:last-child.sum');if(last)last.className='sum total';
    // The roots have done their work.
    if(!quiet)for(const w of busy.webs||[])nets.set(w.i,netOf(w,-1e9,{off:now,straight:true,color:'#a8743a'}));busy.web=null;busy.edges=[];
    // The payout starts where the number stood, on top of a raised tile or a giant tree.
    const root=c.roots?.length===1?c.roots[0]:undefined,from=c.roots&&root===undefined?[ox+W/2,oy+N*H/2-18]:seat(root??busy.sum?.i);if(root!==undefined)from[1]-=lift(root,now)+Math.round(34*(size(root,now)-1));busy.sum=null;for(const i of [...busy.piles?.keys()||[]])pile(i,0,now,'count');busy.lit=busy.focus=null;
    show(PAY,(g,u)=>{g.globalAlpha=.5*Math.min(between(u,0,.18),1-between(u,.55,.78));g.fillStyle='#0b0d11';g.fillRect(-20,-20,stage.width+40,stage.height+40);g.globalAlpha=1},true);
    show(PAY,(g,u)=>{
      const enter=between(u,0,.2),exit=between(u,.56,.82),center=[ox+W/2,oy+N*H/2-18],goal=home(),h=Math.min(44,30+3*String(c.n).length),text='+'+c.n;
      if(u>=.82)return;
      const back=Math.max(0,Math.min(1.1,easeOutBack(between(u,.08,.23))))*(1-easeInQuad(between(u,.49,.62)));
      if(back>0)plate(g,center,(widthOf(text,h)+34)*back,(h+22)*back);
      burst(g,center,between(u,.2,.6),3);
      let at=arc(from,center,Math.min(1,enter*2),0);at=[at[0],at[1]-56*Math.sin(Math.PI*enter*enter)];
      const crush=(1-between(u,.2,.4))**4*(enter>=1);
      number(g,text,exit?arc(center,goal,easeInQuad(exit),26):at,(13+(h-13)*easeOutBack(enter)+10*crush)*(1-.72*exit),'total',1+.3*Math.sin(enter*Math.PI)-.25*crush);
    });
  }else if(FLOW.includes(c.type))tell(c,now,quiet,{play,knock,show,jolt});
  else if(c.type==='boom'){play('final',12,Math.min(1,c.n/1000));jolt(12);if(!quiet)for(const i of [14,15,20,21])hit(i,now,1.1,'#ff587e')}
  else if(c.type==='cash'){
    const was=score;score+=c.n;busy.gained+=c.n;if(quiet)setScore(score);play('cash',12,1);
    // The score rolls up. settle() writes the true number whatever happened.
    if(!quiet)show(230,(g,u)=>setScore(was+(score-was)*easeOutCubic(Math.min(1,u*1.15))));
    if(!quiet)$('total').animate([{transform:'scale(1)'},{transform:'scale(1.6)',offset:.3},{transform:'scale(1)'}],{duration:320,easing:'ease-out'});
  }else if(c.type==='fall'){
    const who=b.cells.length===1?nameAt(b.cells[0]):many(b.cells.length,'tree'),by=b.how==='age'?'':nameAt(b.by[0]),one=(by===who?'another ':'')+who;
    const text=b.how==='kill'?by+' strangled '+one+' to death':b.how==='toll'?by+' woke '+one+' for its last year':who+(!c.early?' died of old age':c.early===b.cells.length?' died early of lost years':' died, '+c.early+' early of lost years');
    line('',{kill:'strangle',toll:'hurry',age:'death'}[b.how],text,b.add?'+'+big(b.add):'','death');for(const k of b.by)knock(k,now,b.how==='kill'?1.2:.7,CREEP[b.how]);
    const was=board;board=[...board];
    for(const [k,i] of b.cells.entries()){
      board[i]={dead:true,...tree(was[i]),lived:was[i].age,stood:0};
      if(!quiet&&was[i]&&!was[i].dead)dying[i]={at:now+(b.how==='age'?k*70:0),how:b.how,was:was[i],by:b.by};
    }
  }else if(c.type==='lose'){
    const [{i,years}]=c.items,n=c.items.length;if(c.why!=='birth')line('',c.why==='toll'?'hurry':'strangle',nameAt(c.by)+(c.why==='toll'?' woke ':' strangled ')+(n>1?many(n,'tree'):nameAt(i)),'−'+many(+short(years),'year')+(n>1?' each':''),'death');
    if(quiet)return;
    for(const p of c.items){(losing[p.i]??=[]).push({at:now,by:p.by,why:c.why,years:p.years});if(c.why!=='birth')knock(p.i,now+LOSE*.3,.6,LOSS[c.why])}
    if(c.why!=='birth')play(c.why==='toll'?'activate':'attach',1,.6);
  }else if(c.type==='thud'){
    play('death',0,1);jolt(b.how==='kill'?6:3);for(const i of b.cells)knock(i,now,b.how==='kill'?1.3:.8,b.how==='age'?'#c9ab80':CREEP[b.how]);
  }else if(c.type==='clear'){
    if(quiet||!board[c.i]?.dead)return;gone[c.i]={at:now,was:board[c.i]};board=[...board];board[c.i]=null;knock(c.by,now,.8);play('attach',1,.6);
    effect(now,SWEEP,(g,u)=>{const [x,y]=middle(c.i);icon(g,'clear',x,y-20-Math.round(8*easeOutCubic(u)))});
  }else if(c.type==='breed'){
    const from=b.back?[b.by[1],b.by[1]]:b.by,[p,q]=b.by.map(middle),d=Math.hypot(q[0]-p[0],q[1]-p[1])||1,to=[(q[0]-p[0])/d*9,(q[1]-p[1])/d*9];
    line('','child',title(b.card)+': a new card','','');if(quiet)return;
    if(!b.back){lean[b.by[0]]={at:now,to};lean[b.by[1]]={at:now,to:[-to[0],-to[1]]}}play('attach',2,.6);
    const goal=store(b),card={...b.card,by:b.from};show(c.land,(g,u)=>birth(g,from.map(middle),goal,card,u));
  }else if(c.type==='seed'){for(const i of b.by)knock(i,now,.6,'#ff8fa8');play('score',c.rank,.6)
  }else if(c.type==='home'){
    const id=kids.get(b);coming.delete(id);if(!quiet){bar();play('return',c.rank,.6);slot(id)?.animate([{transform:'translateY(-26px) scale(1.15,.8)'},{transform:'translateY(5px) scale(.94,1.06)',offset:.55},{transform:'none'}],{duration:280/rate,easing:'ease-in'})}
  }else if(c.type==='board'){ // the simulator's own board becomes the shown one
    losing=none();if(!quiet)c.soil.forEach((x,i)=>{if(x>soil[i])effect(now,520,(g,u)=>drops(g,middle(i),u,Math.min(6,2+shadeOf(x))))});
    let any=false;c.board.forEach((x,i)=>{
      const o=board[i];if(x&&(!o||!!o.dead!==!!x.dead))born[i]=quiet?-1e9:now;if(quiet||!o)return;
      // A ripple from the back corner: trees grow, stumps sink.
      const at=now+(i%N+Math.floor(i/N))*42;
      if(o.dead&&!x)gone[i]={at,was:o};
      else if(!o.dead&&x&&!x.dead&&stageOf(o)!==stageOf(x)){
        grew[i]={at,was:o};any=true;const old=stageOf(x)===3,colors=old?['#8a7048','#b08a4e','#6d5a3c']:kinds[x.s].leaf.slice(1);
        effect(at+GROW*(old?.1:DUCK),old?900:520,(g,u)=>leaves(g,middle(i),u,colors,old?12:8));
      }
    });if(any)play('activate',5,.5);
    board=c.board;field={...field,past:c.past};if(c.soil.join()!==soil.join()){soil=c.soil;land=null}
    busy.names=namesOf(board);
  }
}
// Where the seed of a child goes: down to its card in the store, or just off the board while the store is not shown.
function store(b){
  const e=cards&&slot(kids.get(b)),box=stage.getBoundingClientRect(),k=stage.width/box.width;if(!e)return [stage.width/2,stage.height+10];
  e.scrollIntoView({block:'nearest',inline:'nearest'});return [Math.max(10,Math.min(stage.width-10,(middleOf(e)[0]-box.left)*k)),stage.height+10];
}
// The score's place in the pixels of the board.
function home(){const a=$('total').getBoundingClientRect(),b=stage.getBoundingClientRect(),k=stage.width/b.width;return[(a.left+a.width/2-b.left)*k,(a.top+a.height/2-b.top)*k]}
// Moves a wide number out from under the buttons and the list, and away from the edges.
function clear(x,y,half){
  const b=stage.getBoundingClientRect(),k=stage.width/b.width,box=id=>{const a=$(id).getBoundingClientRect();return {left:(a.left-b.left)*k,right:a.width?(a.right-b.left)*k:0,top:(a.top-b.top)*k,bottom:(a.bottom-b.top)*k}};
  y=Math.max(y,box('turn').bottom+14);for(const a of [box('try'),box('story')])if(y+14>a.top&&y-14<a.bottom&&x-half<a.right&&x+half>a.left)x=a.right+half;
  return [Math.min(stage.width-half,Math.max(half,x)),y];
}
// The running sum, and the multiplier that snaps on at its left until both smash together.
function drawSum(g,now){
  const {sum,mult,merge}=busy;if(!sum)return;
  const pop=t=>1-easeOutCubic(Math.max(0,Math.min(1,t/240))),h=sum.tone==='total'?24:15+2*String(sum.value).length,[x,y]=seat(sum.i),value=String(sum.value),f=pop(now-sum.at);
  if(!mult)return number(g,value,[x,y],h*(1+(sum.tone==='total'?.8:.45)*f),sum.tone,1-.3*f);
  const gap=1-(merge?easeInQuad(Math.min(1,(now-merge)/SMASH)):0),text=short(mult.value)+'×',m=pop(now-mult.at),a=widthOf(value,h),b=widthOf(text,h),all=a+b+5,[at,high]=clear(x,y,all/2+4);
  number(g,value,[at+(all/2-a/2)*gap,high],h*(.35+.65*gap),'gain',1-.12*m);
  number(g,text,[at-(all/2-b/2)*gap,high],h*(.35+.65*gap)*(1+.6*m),'boost',1-.25*m);
}
// ---------- the looks without words ----------
// piles: what every tree holds right now. A change runs from was to v, segs keep where the points came from.
const FLOW=['focus','count','give','got','grow','grown'],HOP=200,BACK=340;
const amount=(i,now)=>{const p=busy.piles.get(i);return p?p.was+(p.v-p.was)*easeOutCubic(Math.max(0,Math.min(1,(now-p.at)/(p.v<p.was?260:170)))):0};
function pile(i,v,now,name,done=false){
  const p=busy.piles.get(i),old=p?.v??0;if(v<.01){v=0;if(!looks[look].rise&&!looks[look].giant)return busy.piles.delete(i)} // tiles and trees shrink back first
  const segs=v<old?[{name:'count',v}]:[...(p?.segs||[])],same=segs.at(-1);if(v>old){if(same?.name===name&&name==='count')segs[segs.length-1]={name,v:same.v+v-old};else segs.push({name,v:v-old})}
  busy.piles.set(i,{was:p?amount(i,now):0,v,at:now,segs,done});
}
const isHub=i=>busy.hubs.has(i),height=(i,now)=>isHub(i)?amount(i,now)/busy.peak:amount(i,now)/busy.leaf;
// Rising tiles: how far a tile stands above the board. A collecting tree has its own, smaller scale, as high as there is room.
const lift=(i,now)=>!busy?.piles||!looks[look].rise?0:Math.round(height(i,now)*(isHub(i)?Math.max(40,Math.min(72,oy+top(i)-64)):28));
const shift=(i,now)=>{const h=lift(i,now),d=press(i,now)-h;return h?Math.min(0,d):d}; // a raised tile bounces, but never into the ground
const size=(i,now)=>!busy?.piles||!looks[look].giant?1:1+height(i,now)*(isHub(i)?2.3:.75);
// While a tree behind the block adds to it, the block turns to glass, so that tree can be seen.
const glass=(i,h,now)=>{const f=busy.from,u=f?(now-f.at)/340:1;return u<1&&f.cells.some(j=>top(j)<top(i)&&Math.abs(left(j)-left(i))<W&&top(i)-top(j)<h+H)?1-.6*Math.sin(Math.PI*u):1};
function column(g,i,h,now){
  const x=ox+left(i),y=oy+top(i)-h,s=struck[i],t=s?(now-s.at)/STRIKE:1;
  if(view?.columns()){
    view.column(i,h,glass(i,h,now));if(t>=0&&t<1)view.mark(i,'',s.color+Math.round(150*(1-t)).toString(16).padStart(2,'0'));
    return view.mark(i,'#ffd23e','#ffd23e38');
  }
  g.globalAlpha=glass(i,h,now);if(h>0)wall(g,cellWall(kindAt(i),level(i)),x,y,h);g.drawImage(tops[i],x,y);g.globalAlpha=1;
  if(t>=0&&t<1)edge(g,x,y,'',s.color+Math.round(150*(1-t)).toString(16).padStart(2,'0'));edge(g,x,y,'#ffd23e','#ffd23e38');
}
// Where points of cell i stand, and where flying points aim. No cell = above the middle, just before the payout.
const spot=(i,now)=>{if(i<0)return [ox+W/2,oy+N*H/2-18];const [x,y]=middle(i),l=looks[look];return l.numbers?isHub(i)?seat(i):[x,y-24]:[x,y-lift(i,now)-(l.ground?0:l.sky?isHub(i)?46:34:l.rise||l.giant?12:4)]};
function flowCues(add,step,before,t,total){
  const {waves,roots}=flow(step,before),l=looks[look],all=waves.flat();let rank=0,fast=1,landed=t;
  add(t,'focus',{cells:[],lit:[],start:{hubs:all.filter(c=>c.absorbed).map(c=>c.i),leaf:Math.max(1,...all.filter(c=>!c.absorbed).map(c=>c.value)),peak:Math.max(1,...all.filter(c=>c.absorbed).map(c=>c.value)),
    webs:l.roots?all.filter(c=>c.absorbed&&ruleOf(before[c.i]).reach.roots).map(c=>({i:c.i,...reachOf(before,c.i)})):[]}});
  // Points go to the trees that woke this one. The Roots look sends them cell by cell along the roots, adding up where roots meet.
  const give=(cells,quick)=>{
    const items=cells.flatMap(c=>c.to.map(to=>({from:c.i,to,n:c.value/c.to.length})));if(!items.length)return;
    const hub=items[0].to,web=l.roots&&items.every(x=>x.to===hub)&&ruleOf(before[hub]).reach.roots?reachOf(before,hub):null;
    if(web&&items.every(x=>web.depth.has(x.from))){
      const up=new Map(web.edges.map(([a,b])=>[b,a])),sum=new Map(items.map(x=>[x.from,x.n]));add(t,'focus',{cells:[hub],lit:[]});
      for(let d=Math.max(...items.map(x=>web.depth.get(x.from)));d>0;d--){
        const now=[...sum].filter(([i])=>web.depth.get(i)===d).map(([from,n])=>({from,to:up.get(from),n}));
        for(const x of now){sum.delete(x.from);sum.set(x.to,(sum.get(x.to)||0)+x.n)}
        if(now.length){add(t,'give',{items:now,hop:260});add(t+260,'got',{items:now,back:true,rank:rank++});t+=320}
      }
    }else{
      if(!quick)add(t,'focus',{cells:[...new Set(items.map(x=>x.to))],lit:[]});
      for(const [k,x] of items.entries()){add(t+k*44,'give',{items:[x],hop:BACK});add(t+k*44+BACK,'got',{items:[x],back:true,rank:rank++})}
      landed=t+(items.length-1)*44+BACK;t=quick?t+60:landed;
    }
  };
  for(const cells of waves){
    const leaves=cells.filter(c=>!c.absorbed),kindsHere=[...new Set(leaves.map(c=>c.s))];
    const groups=[...(l.each?leaves.map(c=>[c]):kindsHere.map(s=>leaves.filter(c=>c.s===s))),...cells.filter(c=>c.absorbed).map(c=>[c])];
    for(const group of groups){
      const hub=group[0].absorbed>0,b=group[0];if(hub)t=Math.max(t,landed+150);
      add(t,'focus',{cells:group.map(c=>c.i),lit:group.flatMap(c=>[c.i,...c.from.map(p=>p.i),...c.parts.map(p=>p.from)])});
      // Count: every counted tree sends its piece, the first of each tree together, then the second, and so on.
      const most=Math.max(...group.map(c=>c.from.length)),gap=(l.each?45:76)*fast;
      for(let k=0;k<most;k++){const items=group.filter(c=>k<c.from.length).map(c=>({from:c.from[k].i,to:c.i,n:c.from[k].n}));add(t+k*gap,'count',{items,hop:HOP});add(t+k*gap+HOP,'got',{items,rank:k})}
      if(most)t+=(most-1)*gap+HOP+(l.each?60:100)*fast;
      const parts=Math.max(...group.map(c=>c.parts.length));
      if(hub&&l.mult&&parts){
        const m={i:b.i,sum:Math.round(b.sum),parts:b.parts,own:b.own,result:Math.round(b.value)};
        add(t,'ready',{b:m});t+=140;b.parts.forEach((p,k)=>{add(t,'send',{b:m,p});add(t+150,'snap',{b:m,n:k+1,rank:rank++});t+=k?260:320});
        t+=130;add(t,'close');add(t+SMASH,'smash',{b:m,rank});t+=SMASH+430;
      }else for(let k=0;k<parts;k++){
        const items=group.filter(c=>c.parts[k]).map(c=>({i:c.i,p:c.parts[k],own:c.parts.slice(0,k+1).reduce((a,p)=>a+p.add,1),end:k===c.parts.length-1}));
        add(t,'grow',{items});add(t+150,'grown',{items,hub,rank:(hub?6:3)+k});t+=hub?k===parts-1?520:340:(l.each?210:250)*fast;
      }
      if(l.each&&!hub)give(group,true);
      fast=Math.max(.62,fast*(l.each?.94:.85));
    }
    give(l.each?cells.filter(c=>c.absorbed):cells);
  }
  t+=140;if(roots.length>1){add(t,'give',{items:roots.map(c=>({from:c.i,to:-1,n:c.value})),hop:300});t+=280}
  add(t,'payout',{n:total,roots:roots.map(c=>c.i)});add(t+PAY*.2,'boom',{n:total});add(t+PAY*.82,'cash',{n:total});
  return t+PAY+60;
}
// One cue of that clock. A skipped or late cue still moves the points, without picture and sound.
function tell(c,now,quiet,{play,knock,show,jolt}){
  const l=looks[look],fly=(x,back)=>{const from=back?spot(x.from,now):l.ground?middle(x.from):(([a,b])=>[a,b-12-lift(x.from,now)])(middle(x.from));knock(x.from,now,back?.6:.7,back?'#90ffed':'#ffd23e');show(c.hop+(l.tail||0),(g,u)=>l.fly(g,from,busy?.piles?spot(x.to,tick):from,u*(c.hop+(l.tail||0)),c.hop,x.n,back))};
  if(c.type==='focus'){
    if(c.start){busy.piles=new Map();busy.hubs=new Set(c.start.hubs);busy.leaf=c.start.leaf;busy.peak=c.start.peak;busy.webs=c.start.webs;busy.edges=c.start.webs.flatMap(w=>w.edges)}
    busy.focus=c.cells;busy.lit=new Set(c.lit);
  }else if(c.type==='count')for(const x of c.items)fly(x,false);
  else if(c.type==='give')for(const x of c.items){fly(x,true);pile(x.from,(busy.piles.get(x.from)?.v??0)-x.n,now,'count')}
  else if(c.type==='got'){
    for(const x of c.items){if(x.to<0)continue;pile(x.to,(busy.piles.get(x.to)?.v??0)+x.n,now,'count');knock(x.to,now,c.back?.75:.45,c.back?'#62ffde':'#ffffff')}
    play(c.back?'return':'score',c.rank,.5);if(c.back)jolt(2);
  }else if(c.type==='grow'){
    busy.from={cells:c.items.filter(x=>x.p.from!==x.i).map(x=>x.p.from),at:now};
    for(const {i,p,own} of c.items){
      knock(p.from,now,1,tone(p));const [x,y]=middle(p.from);
      if(p.from!==i)show(150,(g,u)=>ribbon(g,[x,y-10-lift(p.from,tick)],spot(i,tick),u,14,'#ff9a3c'));
      show(430,(g,u)=>badge(g,p,x+(p.from===i?-22:0),y+4-lift(p.from,tick)-Math.round(10*easeOutCubic(u))));
      if(l.numbers)show(330,(g,u)=>{const [a,b]=spot(i,tick),text=short(own)+'×';number(g,text,[a-widthOf(text,12)/2-14+12*easeInQuad(between(u,.6,1)),b],12*(1+.5*(1-easeOutCubic(Math.min(1,u*3)))),'boost')});
    }
    play('attach',0,1);
  }else if(c.type==='grown'){
    for(const {i,p,end} of c.items){pile(i,p.now,now,p.name==='ground'?'dirt':p.name,end&&c.hub);knock(i,now,c.hub?1.4:.8,tone(p));const at=spot(i,now);show(c.hub?420:300,(g,u)=>burst(g,busy?.piles?spot(i,tick):at,u,c.hub?1.7:.9),true)}
    play(c.hub?'boost':'snap',c.rank,1);jolt(c.hub?c.items[0].end?9:5:2);
  }
}
// News on its way: lit tiles, roads and rings on the ground, lights and icons in the air.
const alpha=a=>Math.round(clamp(a)*255).toString(16).padStart(2,'0');
function drawNews(g,now,ground){
  if(!busy)return;if(ground)busy.news=busy.news.filter(n=>n.beats.some(b=>now<b.at+b.ms));
  for(const {m,beats} of busy.news)for(const b of beats){
    const u=(now-b.at)/b.ms,color=EVENTS[m.key].color;if(u<0||u>=1)continue;
    if(!ground)art.over(g,feed,m,b,now);
    else if(b.kind==='pad'||b.kind==='tread'){const a=Math.min(1,(now-b.at)/120,(1-u)/.35);for(const i of b.on==='source'?m.from:[b.i])if(!lift(i,now))frame(i,color+alpha(a),color+alpha(.5*a),view?0:press(i,now))}
    else art.under(g,feed,m,b,now);
  }
}
function drawGround(g,now){
  for(const [a,b] of busy.edges||[])strike(g,middle(a),middle(b),1,'#a8743a');
  for(const i of busy.focus||[])if(i>=0&&!lift(i,now))frame(i,'#ffffff','#ffffff1c',press(i,now));
  if(looks[look].under)for(const i of busy.piles.keys())looks[look].under(g,held4(i,now));
}
const held4=(i,now)=>{const p=busy.piles.get(i),[x,y]=middle(i);return {i,x,y:y+shift(i,now),v:amount(i,now),pop:1-easeOutCubic(Math.max(0,Math.min(1,(now-p.at)/240))),now,hub:isHub(i),done:p.done,segs:p.segs,leaf:busy.leaf,peak:busy.peak,size:size(i,now),clear}};
const drawPiles=(g,now)=>{for(const i of [...busy.piles.keys()].filter(i=>busy.piles.get(i).v).sort((a,b)=>isHub(a)-isHub(b)||top(a)-top(b)))looks[look].held(g,held4(i,now))};
function play(now){
  // A cue that is very late belongs to a tab that slept: tell its outcome without sound or motion.
  while(busy.list.length&&now>=busy.list[0].at){const c=busy.list.shift();begin(c,now,now-c.at>400)}
  if(!busy.list.length)settle();
}
// The words and marks of a move's losses. They stay until the next move.
function showNews(lines){$('news').innerHTML=lines.map(n=>'<li class="'+n.why+'">'+n.text+'</li>').join('')}
const forget=()=>{kept=new Map();showNews([])};
function keep({result,before}){
  kept=new Map();for(const s of result.steps)for(const p of s.paid)(kept.get(p.i)??kept.set(p.i,[]).get(p.i)).push({why:p.why,years:p.years});
  for(const i of [...kept.keys()])if(!board[i]||board[i].dead)kept.delete(i);
  showNews(news(result,before,title));
}
function settle(){
  if(busy.list.length){fx.length=0;quake=null;calmDown();audio.quiet();for(const c of busy.list.splice(0))begin(c,clock(),true)}
  const {text,gained,deal,move,ends}=busy;names=busy.names;busy=null;coming.clear();setScore(score);best=Math.max(best,Math.round(gained));say(text(gained));keep(move);if(ends)closeYear();update();
  if(deal&&!calm.matches)[...$('hand').children].forEach((e,k)=>{const from=$('pile').offsetWidth?'translate('+($('pile').offsetLeft-e.offsetLeft)+'px,-8px) rotate(-6deg)':'translateY(150%) rotate(9deg)';e.animate([{transform:from,opacity:0},{transform:from,opacity:1,offset:.08},{transform:'none',opacity:1}],{duration:320/rate,delay:k*90/rate,easing:'cubic-bezier(.2,1.3,.4,1)',fill:'backwards'})});
}
const skip=()=>{if(busy)settle()};
// text = the short line at the end, from the points earned. planted = the cell where a tree drops in first, wait = how long its card flies longer than that.
// deal = a new hand comes when all is told.
function run(result,text,{planted,wait=0,deal=false,ends=false}={}){
  const now=clock(),drop=planted!==undefined;last={board,soil,field,score,names,result,text,planted};coming=new Set(kids.values());
  $('story').replaceChildren();forget();
  busy={news:[],list:[...(drop?[{at:now+DROP+wait,type:'plant',i:planted}]:[]),...cuesOf(result.steps,board,now+(drop?330+wait:60),planted)],text,deal,ends,gained:0,names:namesOf(board),move:{result,before:board}};
  if(calm.matches)settle();else{say('Tap the board to skip.');update()}
}
// The same move again, to compare looks. Before the first move: the example, a Birch in front of Aspen.
function replay(){
  skip();if(shut())return;
  if(!last){if(past.length||game)return;return put(32,pure(1))}
  ({board,soil,field,score,names}=last);const {planted}=last;if(planted!==undefined){board=[...board];board[planted]={...board[planted],at:clock()}}
  land=null;fx.length=0;struck.fill(null);calmDown();locked=pointed=-1;setScore(score);run(last.result,last.text,{planted});
}
// ghost = the picture under the pointer, when the card was thrown there.
function tap(i,ghost){
  hover=null;if(busy)return skip(); // a tap only skips the telling
  if(aimed())return lay(i);
  if(shut())return;
  if(board[i]){locked=locked===i?-1:i;return update()}
  if(!cards)return put(i,current());if(!full())return refuse();
  const {plant,paid}=pick;if(!calm.matches)absorb(paid.map(slot),ghost??slot(plant),onScreen(i),THROW/rate);
  put(i,hand.find(deck,plant),hand.spend(deck,plant,paid));
}
const onScreen=i=>{const b=stage.getBoundingClientRect(),k=b.width/stage.width,[x,y]=middle(i);return [b.left+x*k,b.top+(y-8)*k]};
// Puts the children of a move into the store. from = the number the first of them got.
const bear=(result,from)=>{const list=result.steps.flatMap(s=>s.births);kids=new Map(list.map((b,k)=>[b,from+k]));return list.map(b=>({...b.card,by:b.from}))};
const THROW=230,remember=()=>past.push({board,soil,field,score,names,deck,best,quest}),luck=()=>(quest?runs.luck(quest):game)+past.length;
// paid = the deck after paying. Without it the tree is free: the example, or picking from all trees.
function put(i,card,paid){
  remember();const result=plant(board,soil,i,tree(card),luck(),field),{fires}=result.steps[0],woken=Math.max(0,fires.length-1),wait=paid&&!calm.matches?THROW-DROP:0;
  deck=paid??deck;const from=deck.next;deck=hand.add(deck,bear(result,from));if(paid)letGo();
  board=[...board];board[i]={...young(card,i),at:clock()+wait};born[i]=-1e9;locked=-1;pointed=-1;
  const name=title(card),first=fires.length?title(board[fires[0].i]):'';
  run(result,n=>name+' planted. '+(woken?first+' woke '+many(woken,'tree')+(n?': +'+big(n)+'.':', but none of them scored.'):n?first+' answered: +'+big(n)+'.':'No Aspen touches it, so nothing woke.'),{planted:i,wait});
}
function later(){
  skip();if(shut())return;remember();locked=-1;letGo();
  const result=year(board,soil,luck(),field),gone=alive(board)-alive(result.steps.at(-1).board);
  deck=hand.turn(deck,bear(result,deck.next),luck()+deck.year*31);
  run(result,n=>'One year later. '+(n?'+'+big(n)+'. ':'No points. ')+(gone?many(gone,'tree')+' died.':'No tree died.'),{deal:true,ends:!!quest});
}
function back(){skip();const p=past.pop();if(!p)return;board=p.board;soil=p.soil;field=p.field;names=p.names;deck=p.deck;quest=p.quest;best=p.best;letGo();kids=new Map();setScore(score=p.score);last=null;$('story').replaceChildren();forget();land=null;fx.length=0;struck.fill(null);calmDown();locked=-1;say('Went back one step.');update()}
// An empty board, dry ground, three cards and nothing stored.
function newGame(seed,inRun=false){
  skip();quest=null;letGo();game=seed;past.length=0;last=null;board=none();soil=Array(36).fill(0);field=noLand();names=namesOf(board);if(inRun){({run:quest,deck,land:field}=runs.start(seed));cards=true}else deck=hand.open(seed,{bare:true});kids=new Map();best=0;setScore(score=0);
  $('story').replaceChildren();forget();land=null;fx.length=0;struck.fill(null);calmDown();locked=pointed=-1;say(inRun?'Reach '+big(runs.TARGETS[0])+' points in '+runs.TURNS[0]+' years. The first tree of a year absorbs no card.':'A new game. The first tree of a year absorbs no card.');panel();update();
}
// ---------- a run: the target, the shop, the end ----------
function goal(){
  $('goal').hidden=!quest;if(!quest)return;const target=runs.TARGETS[quest.round-1],years=runs.TURNS[quest.round-1],n=Math.round(shown);
  $('lap').textContent='Round '+quest.round+' of '+runs.ROUNDS;$('aim').textContent='Reach '+big(target);$('fill').style.setProperty('--full',Math.min(1,n/target));$('goal').classList.toggle('reached',n>=target);
  $('dots').innerHTML=Array.from({length:years},(_,k)=>'<i'+(k<quest.turn?' class="gone"':'')+'></i>').join('');$('dots').setAttribute('aria-label',many(years-quest.turn,'year')+' left');
}
// The year has been told. After the last one of a round nothing goes back: no undo, no replay.
function closeYear(){
  ({run:quest,deck}=runs.endTurn(quest,deck,score));if(!shut())return;
  won=quest.state==='lost'?0:runs.PRIZE[quest.round]??0;if(owned.includes(won))won=0;if(won){owned.push(won);saveStyles()}
  past.length=0;last=null;hover=null;letGo();locked=pointed=-1;
  say(quest.state==='shop'?'Target reached: '+runs.REWARD+' cards for you. Click an offer, then the cards that pay for it.':quest.state==='won'?'All targets reached.':'The target was not reached.');panel();seen=won;$('shop').focus();
}
let seen=0; // the prize pops up once
const prize=()=>won?'<p class="prize'+(seen===won?'':' new')+'"><img alt="" src="'+sample(won)+'"><span>New card style<b>'+skins[won].title+'</b></span><button data-do="wear"'+(skin===won?' disabled':'')+'>'+(skin===won?'In use':'Use it')+'</button></p>':'';
// A price: as many small card backs. On the chosen offer they are places, and the cards that pay for it fill them.
const coin='<img alt="" src="'+cardBack.toDataURL()+'">',can=price=>hand.payable(deck).length>=price,bill=(what,n)=>'<span class="price" aria-label="'+many(n,'card')+'">'+(pick.plant===what?slots(n,pick.paid.map(id=>hand.find(deck,id))):coin.repeat(n))+'</span>';
// The picture of a ground in the shop: the whole cell, with its depth.
const photos=new Map(),photo=key=>{if(!photos.has(key)){const c=canvas(W,31+CLIFF),g=c.getContext('2d');const rich=key==='rich',own=rich?null:key,lv=rich?shadeOf(6):0;cellSides(g,35,own,lv,0,0);cellTile(g,35,own,lv,0,0);photos.set(key,c.toDataURL())}return photos.get(key)};
const RICH={name:'Rich ground',text:'Every tree on this cell gets +1×.'},groundOf=key=>key==='rich'?RICH:GROUNDS[key];
const useful=i=>{const key=quest.offers[pick.plant];return key==='rich'?!quest.rich.includes(i):key==='burrow'?end===null||runs.apart(end,i):kindAt(i)!==key&&helps(key,board[i],soil[i],field.past[i])};
function panel(){
  const box=$('shop');box.hidden=!shut();if(box.hidden)return;box.classList.toggle('aim',aimed());const more=offered()?need()-pick.paid.length:0;
  if(aimed()){const {name,text}=groundOf(quest.offers[pick.plant]);box.innerHTML='<p class="head"><b>'+(more?'Choose '+many(more,'card')+' for '+name:end===null?'Pick a cell for '+name:'Pick the other end')+'</b></p><p>'+text+'</p><p class="chosen">'+bill(pick.plant,need())+'</p><button data-do="stop">Back to the shop</button>';return}
  if(quest.state!=='shop'){
    const won=quest.state==='won',target=runs.TARGETS[quest.round-1];
    box.innerHTML='<p class="head"><b>'+(won?'You won the run':'The run ends in round '+quest.round)+'</b></p><p class="sum"><b>'+big(Math.round(score))+'</b> of '+big(target)+'</p><span class="bar" style="--full:'+Math.min(1,score/target)+'"></span><p>'+(won?'All '+runs.ROUNDS+' targets reached.':big(target-Math.round(score))+' more points were needed.')+' Best move: '+big(best)+'.</p>'+prize()+'<p class="foot"><button data-do="free">Free play</button><button class="go" data-do="new">New run</button></p>';return;
  }
  const o=quest.offers,offer=(what,name,pic,text,price,sold)=>'<button class="offer'+(pick.plant===what?' chosen':'')+'" data-buy="'+what+'" aria-pressed="'+(pick.plant===what)+'"'+(sold||!can(price)?' disabled':'')+'>'+(sold?'<b class="sold">Sold</b>':pic+'<b>'+name+'</b><span class="text">'+text+'</span>'+bill(what,price))+'</button>';
  const own=s=>deck.pool.filter(x=>x===s).length,art=(src,cls='')=>'<img class="'+cls+'" alt="" src="'+src+'">';
  const trees=o.trees.map((s,k)=>s===null?offer('tree'+k,'','','',0,true):offer('tree'+k,kinds[s].name+(own(s)?' again':''),art(portrait(pure(s)).toDataURL()),marked(upper(sentence(pure(s)))+'.',false),runs.PRICE.tree)).join('');
  const rules={cards:['Fourth card','Four cards every year, not three.'],free:['Free second','Your second tree each year absorbs no card.']},rule=o.rule&&rules[o.rule];
  const again=runs.priceOf(quest,'reroll'),cut=!quest.removed&&deck.pool.length>runs.LEAST&&can(runs.PRICE.remove),removing=pick.plant==='remove';
  box.innerHTML='<div class="head"><b>Round '+quest.round+' reached</b>'+prize()+'<span class="purse" title="The cards in your hand are the money">'+coin+(more?'Choose '+more+(pick.paid.length?' more':''):removing?'Click a tree below':offered()?'Click it again':hand.payable(deck).length+' to spend')+'</span></div><div class="offers">'+trees
    +['plain','special'].map(what=>o[what]?offer(what,groundOf(o[what]).name,art(photo(o[what]),'cell'),groundOf(o[what]).text,runs.priceOf(quest,what)):offer(what,'','','',0,true)).join('')+(rule||deck.size<=3||!deck.free2?offer('rule',rule?.[0],o.rule==='free'?art(cardBack.toDataURL(),'small'):art(backs().toDataURL(),'back'),rule?.[1],runs.PRICE.rule,!rule):'')+'</div>'
    +'<div class="pool"><span>'+(removing?'Which one goes?':'Your cards come from')+'</span>'+[...deck.pool].sort((a,b)=>a-b).map(s=>(removing?'<button data-cut="'+s+'"':'<span')+' class="who" title="'+kinds[s].name+'"><img alt="'+kinds[s].name+'" src="'+mini(s).toDataURL()+'">'+(removing?'</button>':'</span>')).join('')+'</div>'
    +'<p class="foot">'+[['remove','Remove a tree',cut,runs.PRICE.remove],['reroll','New offers',can(again),again]].map(([what,name,yes,price])=>'<button'+(pick.plant===what?' class="chosen"':'')+' data-buy="'+what+'" aria-pressed="'+(pick.plant===what)+'"'+(yes?'':' disabled')+'>'+name+bill(what,price)+'</button>').join('')+'<button class="go" data-do="next">Round '+(quest.round+1)+': '+big(runs.TARGETS[quest.round])+'</button></p>';
}
// Buys the chosen offer with the chosen cards. They go into it, or into the cell of a ground.
function shopping(arg){
  const got=runs.buy(quest,deck,pick.plant,arg,pick.paid);if(!got)return false;
  if(!calm.matches)absorb(pick.paid.map(slot),arg?.cell>=0?onScreen(arg.cell):$('shop').querySelector('.chosen'),null,THROW/rate);
  quest=got.run;deck=got.deck;soil=got.soil??soil;field=got.land??field;board=got.board??board;land=null;couples={};letGo();
  audio.hit('cash',4,.5);return true;
}
function lay(i){
  if(i<0)return;if(!full())return refuse();const key=quest.offers[pick.plant],{name,text}=groundOf(key),two=key==='burrow';
  if(two&&(end===null||end===i)){end=end===null?i:null;if(!calm.matches)hit(i,clock(),1,GROUNDS.burrow.color);say(end===null?'Tap the first end.':'Now tap the other end. It must not touch this one.');panel();return request()}
  if(two&&!runs.apart(end,i))return say('These two cells already touch. Tap one farther away.');
  if(!shopping({cell:two?end:i,to:i,soil,land:field,board}))return say(two?'These two cells are already joined. Tap another one.':'This cell already has '+name+'. Pick another one.');
  if(!calm.matches)hit(i,clock(),1,GROUNDS[key]?.color??'#ffd23e');say(name+'. '+text);panel();update();
}
$('shop').onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;const {buy,cut}=b.dataset,what=b.dataset.do;thock(2);
  if(buy||cut!==undefined){
    if(cut!==undefined){if(!full())return refuse();shopping(+cut);choosing(pick)}
    else if(pick.plant===buy&&full()&&buy!=='remove'){shopping();choosing(pick)}
    else choosing(pick.plant===buy?NONE:aim(buy)); // clicked too early: it lets go
  }else{
    if(what==='stop')letGo();
    else if(what==='wear')wear(won);
    else if(what==='new'||what==='free')return fresh(what==='new');
    else if(what==='next'){letGo();won=0;({run:quest,deck}=runs.leave(quest,deck));couples.board=null;say('Round '+quest.round+': reach '+big(runs.TARGETS[quest.round-1])+' points in '+runs.TURNS[quest.round-1]+' years.')}
    panel();update();if(what==='stop')advise();
  }
  (buy&&$('shop').querySelector('[data-buy="'+buy+'"]:not(:disabled)')||$(shut()?'shop':'stage')).focus({preventScroll:true});
};
const fresh=inRun=>newGame(1000*(1+Math.floor(Math.random()*1e6)),inRun);
function choose(i){if(i!==chosen)thock(i);chosen=i;[...$('trees').children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));update()}

// ---------- page ----------
$('trees').innerHTML=kinds.map((k,i)=>{
  return '<button aria-pressed="false"><img alt="" width="100" height="84" src="'+portrait(pure(i)).toDataURL()+'"><span>'+k.name+'</span></button>';
}).join('');
[...$('trees').children].forEach((b,i)=>{b.onclick=()=>choose(i)});
$('year').onclick=()=>{thock(-4);later()};$('undo').onclick=()=>{thock(-7);back()};$('new').onclick=()=>{thock(-2);fresh(false)};$('run').onclick=()=>{thock(-2);fresh(true)};
const numbered=looks.map((l,i)=>[l,i]),options=(name,list)=>'<optgroup label="'+name+'">'+list.map(([l,i])=>'<option value="'+i+'">'+(l.tell===undefined?i+1+'  ':'')+l.name+'</option>').join('')+'</optgroup>';
$('look').innerHTML=options('Score styles',numbered.filter(([l])=>l.tell!==undefined))+options('Older, keys 1 to 9',numbered.filter(([l])=>l.tell===undefined));$('look').value=look;
// Only the score styles can write numbers in four ways, and only Merging has ways to travel.
const extras=()=>{const l=looks[look];$('digits').hidden=l.tell===undefined;$('way').hidden=l.tell!==4};extras();
for(const [id,key,names,first=''] of [['way','way',teller.WAYS.map(w=>w.name),'<option value="-1">Same as events</option>'],['digits','style',digitStyles]]){const e=$(id);e.innerHTML=first+names.map((n,k)=>'<option value="'+k+'">'+n+'</option>').join('');e.value=how[key];e.onchange=()=>{skip();how[key]=+e.value;thock(6);replay()}}
const showLook=i=>{skip();look=i;$('look').value=i;extras();thock(i);replay()};
$('look').onchange=e=>showLook(+e.target.value);
$('feed').innerHTML='<option value="">Events: as before</option>'+SETS.filter(s=>s.spark).map(s=>'<option value="'+s.key+'">Events: '+s.name+'</option>').join('');$('feed').value=feed;
// The same move again with the other look, to compare.
$('feed').onchange=e=>{skip();feed=e.target.value;try{localStorage.setItem(FEEDS,feed)}catch{}thock(5);replay()};$('again').onclick=()=>{thock(2);replay()};
$('rate').onclick=()=>{base=clock();since0=performance.now();rate={1:2,2:.5,.5:1}[rate];$('rate').textContent=(rate===.5?'½':rate)+'×';thock(2)};
document.addEventListener('keydown',e=>{
  if($('glossary').open||$('wardrobe').open)return;
  if(e.key==='Escape'&&pick.plant!==null&&$('word').hidden){choosing(NONE);if(shut())$('shop').focus();return}
  if(shut())return;
  const n=e.key.length===1?'qwet'.indexOf(e.key.toLowerCase()):-1;if(cards&&n>=0&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&e.target.tagName!=='SELECT'&&deck.hand[n]&&!busy?.deal)return take(deck.hand[n].id);
  const i=+e.key-1;if(looks[i]&&looks[i].tell===undefined&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&e.target.tagName!=='SELECT')showLook(i)});
$('mix').innerHTML=hybridLooks.map((l,i)=>'<option value="'+i+'">'+l+'</option>').join('');
$('kin').innerHTML=ways.map((n,k)=>'<option value="'+k+'">'+n+'</option>').join('');$('kin').onchange=e=>{way=+e.target.value;thock(5);update();styleList()};
$('mix').onchange=e=>{setHybrid(+e.target.value);thock(4);update()};
// ---------- the view: the flat board, or the same board in 3D ----------
const showView=name=>{
  const three=name!=='flat';
  if(three&&!view3d.start()){for(const o of $('view').options)o.disabled=o.value!=='flat';$('view').value='flat';return say('This browser cannot draw in 3D.')}
  const told=!!busy;skip();
  view3d.sprites=name==='3d-sprites';if(three)view3d.enter();else view3d.leave();
  useView(three?view3d:null);$('view').value=name;fit();if(three&&!told)say('Drag the board to turn it.');
};
$('view').onchange=e=>{thock(3);showView(e.target.value)};
[...$('deck').children].forEach((b,k)=>{b.onclick=()=>{cards=!k;hover=null;locked=-1;thock(k);update()}});
// A card is picked with a click, or thrown onto the board: drag it there and let go.
let drag=null,dragged=false;const cardAt=e=>e.target.closest?.('[data-id]');
$('bar').addEventListener('click',e=>{if(dragged){dragged=false;return}const c=cardAt(e);if(!c||busy?.deal&&c.parentNode===$('hand'))return;take(+c.dataset.id)});
// A card leans to the pointer, and light runs over it.
$('bar').addEventListener('pointermove',e=>{
  const c=cardAt(e);if(!c||drag?.ghost||e.pointerType!=='mouse'||calm.matches)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));
  for(const [k,v] of [['--ry',(x-.5)*24+'deg'],['--rx',(.5-y)*24+'deg'],['--gx',Math.round((x-.5)*45)]])c.style.setProperty(k,v);
});
$('bar').addEventListener('pointerout',e=>{const c=cardAt(e);if(c&&!c.contains(e.relatedTarget))for(const k of ['--rx','--ry'])c.style.removeProperty(k)});
$('bar').addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const c=cardAt(e),id=c&&!drag&&!c.closest('.wait')?+c.dataset.id:null;if(id!==null)over(id);else close()});
$('bar').addEventListener('pointerleave',()=>close());
// The rule stays for a moment, so that the pointer can move up into it and rest on a word.
let closing=0;const over=id=>{clearTimeout(closing);if(id!==hover){hover=id;card()}},close=()=>{clearTimeout(closing);closing=setTimeout(over,220,null)};
$('info').addEventListener('pointerenter',()=>clearTimeout(closing));$('info').addEventListener('pointerleave',close);
const sample=k=>{const c=pure(11);return (k?skins[k].front(c,false):face(c)).toDataURL()}; // a Maple in each style
function styleList(){
  $('styles').innerHTML=skins.map((s,k)=>{const has=owned.includes(k),round=Object.keys(runs.PRIZE).find(r=>runs.PRIZE[r]===k);
    return '<button data-skin="'+k+'" aria-pressed="'+(k===skin)+'"'+(has?'':' disabled')+'><img alt="" src="'+sample(k)+'"><b>'+s.title+'</b><span>'+(k===skin?'In use':has?'Use it':+round===runs.ROUNDS?'Win a run':'Reach the target of round '+round)+'</span></button>'}).join('');
  $('kin').disabled=skin>0;
}
for(const b of [$('pile'),$('skins')])b.onclick=()=>{thock(1);styleList();$('wardrobe').showModal()};
$('wardrobe').onclick=e=>{const b=e.target.closest('[data-skin]');if(b){wear(+b.dataset.skin);styleList();$('styles').children[skin].focus()}else if(e.target===$('wardrobe')||e.target.closest('[data-close]'))$('wardrobe').close()};
tips($('word'));$('words').onclick=()=>{thock(1);if(!$('list').innerHTML)$('list').innerHTML=wordList();$('glossary').showModal()};
$('glossary').onclick=e=>{if(e.target===$('glossary')||e.target.closest('[data-close]'))$('glossary').close()};
$('bar').addEventListener('pointerdown',e=>{dragged=false;const c=cardAt(e);if(c&&e.pointerType!=='touch'&&!e.button&&!busy&&!shut()&&!hand.sleeps(deck,+c.dataset.id))drag={id:+c.dataset.id,x:e.clientX,y:e.clientY,card:hand.find(deck,+c.dataset.id)}});
addEventListener('pointermove',e=>{
  if(!drag)return;
  if(!drag.ghost){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;dragged=true;thock(drag.card.s);locked=-1;choosing(lead(pick,drag.id));drag.ghost=new Image();drag.ghost.src=portrait(drag.card).toDataURL();drag.ghost.className='flying held';document.body.append(drag.ghost)}
  drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
});
for(const type of ['pointerup','pointercancel'])addEventListener(type,e=>{
  if(!drag)return;const {ghost}=drag;drag=null;if(!ghost)return;setTimeout(()=>{dragged=false},0);
  const i=type==='pointerup'&&e.target===stage?cellAt(e):-1;if(i>=0&&!board[i])tap(i,ghost);ghost.remove();
});
$('sound').onclick=()=>{sound=!sound;$('sound').setAttribute('aria-pressed',String(sound));if(sound)thock(0);else audio.quiet()};
function cellAt(e){
  const box=stage.getBoundingClientRect(),k=stage.width/box.width;if(view)return view.cellAt((e.clientX-box.left)*k,(e.clientY-box.top)*k);
  const x=(e.clientX-box.left)*k-ox-W/2,y=(e.clientY-box.top)*k-oy;
  const a=Math.floor((x/32+y/16)/2),b=Math.floor((y/16-x/32)/2);return a>=0&&b>=0&&a<N&&b<N?b*N+a:-1;
}
const point=i=>{if(i!==pointed){pointed=i;update()}};
stage.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')point(cellAt(e))});
// Any cell goes down under the finger and springs back, planted or not.
const release=()=>{if(held>=0&&!calm.matches)hit(held,clock(),.8);held=-1;request()};
stage.addEventListener('pointerdown',e=>{const i=cellAt(e);if(i<0)return;thock(board[i]&&!board[i].dead?board[i].s:0);if(!calm.matches)held=i;request()});
for(const type of ['pointerup','pointercancel'])addEventListener(type,release);
stage.addEventListener('pointerleave',()=>{point(-1);release()});
stage.addEventListener('click',e=>{
  const i=cellAt(e);if(i<0){locked=-1;return point(-1)}
  // A finger has no hover: the first tap on a free cell shows the plan, the second plants.
  if(e.pointerType==='touch'&&!board[i]&&locked!==i){skip();locked=i;pointed=-1;return update()}
  tap(i);
});
let focus=14;
stage.addEventListener('keydown',e=>{
  const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(m){e.preventDefault();const x=focus%N+m[0],y=Math.floor(focus/N)+m[1];if(x>=0&&y>=0&&x<N&&y<N)focus=y*N+x;point(focus);say((board[focus]?(board[focus].dead?'Dead ':'')+title(board[focus]):'Free cell')+'. '+(kindAt(focus)?GROUNDS[kindAt(focus)].name+'. ':'')+dirt(focus)+'.')}
  else if(e.key==='Enter'||e.key===' '){e.preventDefault();tap(focus)}
});
stage.addEventListener('blur',()=>point(-1));
new ResizeObserver(fit).observe($('play'));
if(matchMedia('(hover: none)').matches)say('Pick a card, then tap a cell.');
choose(0);fit();
