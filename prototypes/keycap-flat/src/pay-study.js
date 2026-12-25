// Study page: the hand of the game with three ways to show which card is planted and which cards it absorbs. The board shows who can breed with whom.
// Cards, prices and paying are the ones of the game (hand.js, pick.js). Planting here has no turn and no points.
import * as hand from './hand.js';
import {NONE,click,ready,aim,lead} from './pick.js';
import {looks,slots,mark,fan,slide,roots,absorb,ground,hearts,hint,snap,open,WAIT} from './pay-marks.js';
import {pure,KINDS,pairs,reachOf,kin,ruleOf} from './forest.js';
import {isHub} from '../../forestbloom-sim/src/merge.js';
import {N,W,H,CLIFF,left,top,tile,sides,edge} from './land.js';
import {clusterOf,stageOf,kinds} from './pixel-trees.js';
import {stand,rise,dust} from './life.js';
import {doesOf,sentence} from './words.js';
import {icon} from './icons.js';
import {face} from './faces.js';
import {portrait} from './cards.js';
import {infoWindow} from './window.js';
import {keySound} from './score-audio.js';

const $=id=>document.getElementById(id),calm=matchMedia('(prefers-reduced-motion: reduce)'),TALL=34,OFFER=2,EFFECT=230,kind=name=>KINDS.findIndex(k=>k.name===name);
// A dot is a free cell, the number after a tree its age. Linden with trees all around it, also at its corners; pairs side by side; two trees that touch at a corner only.
const PLAN='Oak7 Maple6 . . . Cypress8  Aspen6 . . . Elder6 .  . . Aspen5 . Oak7 .  . . . Linden5 . .  . Rowan2 . Birch3 Maple6 .  Sequoia7 . . . . Alder1'.trim().split(/\s+/);
const fresh=()=>PLAN.map((s,i)=>{const [,name,age]=s.match(/^(\D+)(\d+)$/)??[];return name?{...pure(kind(name)),age:+age,worn:0,rest:0,wait:9,order:i}:null});
const soil=[0,0,0,1,1,1,0,0,1,1,2,1,0,1,1,2,2,1,0,1,2,2,1,1,0,0,1,1,1,0,0,0,0,1,0,0];
let look=1,full='',fullAt=0,deck,pick,board,sold,game=1,pointed=-1,locked=-1,hover=null,slow=1,sound=true,scale=2,ox=0,oy=0,queued=false,rooted='',rootAt=0;
const stage=$('stage'),pen=stage.getContext('2d'),row=$('row'),thock=keySound(()=>sound&&navigator.userActivation?.hasBeenActive);
const cardOf=id=>row.querySelector('[data-id="'+id+'"]'),shop=()=>pick.plant==='offer',need=()=>shop()?OFFER:hand.cost(deck),left_=()=>hand.payable(deck,shop()?null:pick.plant).length,offered=pure(kind('Hawthorn'));
const name=c=>kinds[c.s].name+(c.gift===null?'':' × '+kinds[c.gift].name),middle=i=>[ox+left(i)+W/2,oy+top(i)+H/2];

// ---------- the hand ----------
const faces=new Map(),faceOf=c=>{const bred=!!c.by,key=JSON.stringify([c.s,c.gift,c.genome,c.by?.map(p=>p.s)]);if(!faces.has(key))faces.set(key,face(c,bred,0).toDataURL());return faces.get(key)};
function build(){
  const words=c=>c.by&&c.gift!==null?'<b class="two"><i>'+kinds[c.s].name+'</i><i>'+kinds[c.gift].name+'</i></b>':'<b>'+kinds[c.s].name+'</b>';
  const one=(c,k)=>'<div class="card'+(c.by?' bred':'')+'" data-id="'+c.id+'" style="--d:'+-(c.id*7%10)*.34+'s"><button aria-label="'+name(c)+'"><img class="face" alt="" draggable="false" src="'+faceOf(c)+'">'+words(c)+(k<0?'':'<kbd>'+'QWET'[k]+'</kbd>')+'</button></div>';
  $('hand').innerHTML=deck.hand.map((c,k)=>c?one(c,k):'').join('');$('store').innerHTML=deck.store.map(c=>one(c,-1)).join('');
}
function update(change=()=>{}){
  slide(row,()=>{
    change();const n=need(),cards=pick.paid.map(id=>hand.find(deck,id));document.body.dataset.pay=looks[look].key;document.body.classList.toggle('ready',ready(pick,n));
    mark(row,pick,n,looks[look].key,id=>hand.find(deck,id));
    const wide=innerWidth>760;fan(row,pick,n,looks[look].key,{room:innerWidth-(wide?60:24),least:wide?.12:.24,store:$('store').firstElementChild});
    $('offer').innerHTML='<img alt="" src="'+portrait(offered).toDataURL()+'"><b>'+(sold?'Sold':name(offered))+'</b><span>'+(shop()&&ready(pick,n)?'Click again to buy it.':'A tree of the shop.')+'</span>'+(sold?'':slots(OFFER,shop()?cards:[]));
  },170/slow);
  $('offer').disabled=sold;$('offer').classList.toggle('picked',shop());$('say').textContent=shop()&&ready(pick,OFFER)?'Click the offer again to buy it.':hint(pick,need(),left_());
  $('what').textContent=looks[look].say;[...$('looks').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===look));[...$('price').querySelectorAll('button')].forEach((b,k)=>b.setAttribute('aria-pressed',k===hand.cost(deck)));
  // Ready with other cards than before: tell it.
  const key=ready(pick,need())?pick.plant+':'+pick.paid:'';
  if(key&&key!==full){fullAt=performance.now()+(calm.matches?-1e4:WAIT/slow);if(!calm.matches){snap(shop()?$('offer'):cardOf(pick.plant),shop()?[]:pick.paid.map(cardOf),slow);[12,19].forEach((n,k)=>setTimeout(thock,WAIT+k*70,n,.8))}}
  full=key;web();ask();
}
// The cells one can click now. Once one of them is pointed at, its plan is shown instead.
const lit=()=>full&&!shop()&&pointed<0&&locked<0?[...Array(36).keys()].filter(i=>!board[i]):[];
// Look 3. A new root grows, those that stood already stay.
function web(){
  const c=$('web'),px=row.querySelector('.card')?.offsetWidth/66,on=looks[look].key==='roots'&&!shop()&&pick.paid.length>0;c.hidden=!on;if(!on){rooted='';return}
  const key=pick.plant+':'+pick.paid;if(key!==rooted){rooted=key;rootAt=performance.now()}
  const w=innerWidth,h=48*px;c.width=Math.floor(w/px);c.height=48;c.style.width=c.width*px+'px';c.style.height=h+'px';
  const base=$('bar').getBoundingClientRect().bottom,tree=cardOf(pick.plant),places=[...tree.querySelectorAll('.slots i')],at=(x,y)=>[x/px,48-(base-y)/px],g=c.getContext('2d'),u=calm.matches?1:Math.min(1,(performance.now()-rootAt)*slow/170);
  const links=pick.paid.map((id,k)=>{const e=cardOf(id),r=e.getBoundingClientRect(),s=places[k].getBoundingClientRect();return [at(r.left+r.width/2,r.bottom-6*px),at(s.left+s.width/2,s.bottom+px)]});
  const old=links.slice(0,-1);if(old.length)roots(g,old,44);roots(g,links.slice(-1).map(l=>[...l]),44,u);requestAnimationFrame(()=>{if(rooted)web()});
}

// ---------- the board ----------
function fit(){
  const b=$('play').getBoundingClientRect(),r=devicePixelRatio||1,w=b.width*r,h=b.height*r;scale=Math.max(1,Math.floor(Math.min(w/(N*W+4),h/(N*H+CLIFF+TALL))));
  stage.width=Math.ceil(w/scale);stage.height=Math.ceil(h/scale);stage.style.width=stage.width*scale/r+'px';stage.style.height=stage.height*scale/r+'px';ox=Math.floor(stage.width/2)-W/2;oy=Math.floor((stage.height-(N*H+CLIFF+TALL))/2)+TALL;update();
}
const ask=()=>{if(!queued){queued=true;requestAnimationFrame(paint)}},grown=c=>({...c,age:Math.max(c.age,c.genome.breedAge+1)});
function see(){
  const i=pointed>=0?pointed:locked,c=i>=0?board[i]:null;if(i<0)return null;if(c)return {i,c,...kin(board,i,pairs(board,soil,game)),reach:reachOf(board,i)};
  const card=shop()||pick.plant===null?null:hand.find(deck,pick.plant);if(!card)return {i,region:[],pairs:[]};
  const {s,gift,genome}=card,next=[...board];next[i]={s,gift,genome,age:0,worn:0,rest:0,wait:9,order:99};return {i,c:next[i],ghost:true,...kin(next,i,pairs(next,soil,game)),reach:reachOf(next,i)};
}
function paint(){
  queued=false;const g=pen,now=performance.now(),s=see(),order=[...Array(36).keys()].sort((a,b)=>top(a)-top(b)||a-b);let moving=false;
  g.imageSmoothingEnabled=false;g.fillStyle='#16181d';g.fillRect(0,0,stage.width,stage.height);for(const i of order){const lv=Math.min(2,soil[i]);sides(g,i,lv,ox+left(i),oy+top(i));tile(g,i,lv,ox+left(i),oy+top(i))}
  const frame=(i,c,f)=>edge(g,ox+left(i),oy+top(i),c,f),cells=lit();if(cells.length&&open(frame,cells,middle,(now-fullAt)*slow))moving=true;
  const hub=s?.c&&isHub(ruleOf(s.c));
  if(s?.c){if(!hub){for(const j of s.reach.covered)if(!s.reach.hit.includes(j))frame(j,'#ffffff2e');for(const j of s.reach.hit)frame(j,'#ffd23e','#ffd23e40')}ground(frame,s.region.filter(j=>j!==s.i))}if(s)frame(s.i,'#ffffff','#ffffff24');
  for(const i of order){
    const c=board[i]??(s?.i===i&&s.ghost?s.c:null);if(!c)continue;const [x,y]=middle(i),u=c.at?(now-c.at)*slow/280:2,[sx,sy]=u<1?rise(u):[1,1];if(u<1.6)moving=true;if(u<0)continue;
    for(const t of clusterOf(c)){const w=Math.max(4,[4,6,9,8][stageOf(c)]);g.fillStyle='#0000004d';g.fillRect(x+t.x-w+2,y+t.y-1,w*2,3);g.globalAlpha=board[i]?1:.8;stand(g,t.img,x+t.x,y+t.y,sx,sy);g.globalAlpha=1}
    if(u<1.6&&c.at)dust(g,[x,y],u/1.6);
  }
  if(s?.c){hearts(g,s.pairs,middle);if(!hub)for(const [j,names] of s.reach.acts){const list=doesOf(s.c.genome).filter(x=>names.includes(x.name));list.forEach((x,k)=>icon(g,x.sign,ox+left(j)+W/2+k*12-(list.length-1)*6,oy+top(j)+H/2+5))}}
  if(moving)ask();
}
const cellAt=e=>{const b=stage.getBoundingClientRect(),k=stage.width/b.width,x=(e.clientX-b.left)*k-ox-W/2,y=(e.clientY-b.top)*k-oy,a=Math.floor((x/32+y/16)/2),c=Math.floor((y/16-x/32)/2);return a>=0&&c>=0&&a<N&&c<N?c*N+a:-1};
const spot=i=>{const b=stage.getBoundingClientRect(),k=b.width/stage.width,[x,y]=middle(i);return [b.left+x*k,b.top+y*k]};

// ---------- choosing and planting ----------
const take=id=>{const c=hand.find(deck,id);if(!c)return;thock(c.s);pick=click(pick,id,need());hover=null;opener.hide();update()};
function refuse(){thock(-9);for(const e of document.querySelectorAll(shop()?'#offer .slots':'#row .slots'))e.animate([0,-7,6,-4,2,0].map(x=>({translate:x+'px'})),300);$('say').textContent=hint(pick,need(),left_())}
function tap(i){
  if(board[i]){locked=locked===i?-1:i;return ask()}
  if(shop()||pick.plant===null)return void($('say').textContent='Click a card first.');if(!ready(pick,need()))return refuse();
  const {s,gift,genome}=hand.find(deck,pick.plant),quiet=calm.matches,[x,y]=spot(i);if(!quiet)absorb(pick.paid.map(cardOf),cardOf(pick.plant),[x,y-14],EFFECT/slow);
  deck=hand.spend(deck,pick.plant,pick.paid);board=[...board];board[i]={s,gift,genome,age:0,worn:0,rest:0,wait:9,order:50+deck.plays,at:quiet?0:performance.now()+(EFFECT-30)/slow};pick=NONE;locked=pointed=-1;thock(5);update(build);
}
$('offer').onclick=()=>{
  if(!shop()){thock(2);pick=aim('offer');return update()}
  if(!ready(pick,OFFER)){thock(-3);pick=NONE;return update()}
  if(!calm.matches)absorb(pick.paid.map(cardOf),$('offer'),null,EFFECT/slow);deck=hand.pay(deck,pick.paid,OFFER);sold=true;pick=NONE;thock(9);update(build);
};
const deal=()=>{const plays=deck?.plays??1;deck={...hand.add(hand.open(game),[pure(kind('Linden'))],0),plays:Math.min(3,plays)};pick=NONE;board=fresh();sold=false;locked=-1;update(build)};
const wear=k=>{look=k;thock(k*2);update()},charge=n=>{deck={...deck,plays:n};pick=NONE;thock(n);update()};
$('looks').innerHTML=looks.map((l,k)=>'<button>'+(k+1)+' '+l.title+'</button>').join('');[...$('looks').children].forEach((b,k)=>{b.onclick=()=>wear(k)});
$('price').insertAdjacentHTML('beforeend',[0,1,2,3].map(n=>'<button aria-label="'+n+' cards">'+n+'</button>').join(''));[...$('price').querySelectorAll('button')].forEach((b,n)=>{b.onclick=()=>charge(n)});
$('again').onclick=()=>{game++;thock(4);deal()};$('slow').onclick=()=>{slow=slow===1?.2:1;$('slow').setAttribute('aria-pressed',slow<1)};$('sound').onclick=()=>{sound=!sound;$('sound').setAttribute('aria-pressed',sound)};
// The rule of the card under the pointer, as in the game. The tree that is chosen shows its plan on the board instead.
const opener=infoWindow($('info'),{calm:()=>calm.matches,tick:()=>thock(8,.4)});let closing=0;
function over(id){
  clearTimeout(closing);if(id===hover)return;hover=id;const c=id===null||id===pick.plant?null:hand.find(deck,id);if(!c)return opener.hide();
  const e=cardOf(id),info=$('info');opener.show(c,e,{place(){const r=e.querySelector('.face').getBoundingClientRect(),w=info.offsetWidth,tag=row.querySelector('[data-role=plant] .tag')?.getBoundingClientRect(),high=tag?.width?tag.top:r.top;info.style.setProperty('--foot',innerHeight-Math.min(r.top,high)+18+'px');info.style.left=Math.max(12,Math.min(innerWidth-w-12,r.left+(r.width-w)/2))+'px'}});
}
const close=()=>{clearTimeout(closing);closing=setTimeout(over,220,null)},of=e=>e.target.closest?.('#row [data-id]');let drag=null,dragged=false;
$('bar').onclick=e=>{if(dragged){dragged=false;return}const c=of(e);if(c)take(+c.dataset.id)};
$('bar').onpointerover=e=>{if(e.pointerType==='mouse'){const c=of(e);if(c&&!drag)over(+c.dataset.id);else close()}};$('bar').onpointerleave=close;$('info').onpointerenter=()=>clearTimeout(closing);$('info').onpointerleave=close;
$('bar').onpointerdown=e=>{dragged=false;const c=of(e);if(c&&e.pointerType!=='touch'&&!e.button)drag={id:+c.dataset.id,x:e.clientX,y:e.clientY}};
addEventListener('pointermove',e=>{
  if(!drag)return;
  if(!drag.ghost){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;dragged=true;over(null);if(shop())pick=NONE;pick=lead(pick,drag.id);update();drag.ghost=new Image();drag.ghost.src=portrait(hand.find(deck,drag.id)).toDataURL();drag.ghost.className='flying held';document.body.append(drag.ghost)}
  drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
});
for(const type of ['pointerup','pointercancel'])addEventListener(type,e=>{if(!drag)return;const {ghost}=drag;drag=null;if(!ghost)return;ghost.remove();setTimeout(()=>{dragged=false},0);const i=type==='pointerup'&&e.target===stage?cellAt(e):-1;if(i>=0&&!board[i])tap(i)});
stage.onpointermove=e=>{if(e.pointerType==='mouse'){const i=cellAt(e);if(i!==pointed){pointed=i;ask()}}};stage.onpointerleave=()=>{pointed=-1;ask()};
stage.onclick=e=>{if(dragged)return;const i=cellAt(e);if(i<0){locked=-1;return ask()}if(e.pointerType==='touch'&&!board[i]&&locked!==i){locked=i;return ask()}tap(i)}; // a finger: first the plan, then the planting
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;const n='qwet'.indexOf(e.key.toLowerCase());if(e.key.length===1&&deck.hand[n])take(deck.hand[n].id);else if(looks[+e.key-1])wear(+e.key-1);else if(e.key==='Escape'){pick=NONE;update()}});
// Only used by the check.
window.trees=()=>board.filter(Boolean).length;window.spot=spot;window.lit=()=>lit().length;
deal();new ResizeObserver(fit).observe($('play'));
