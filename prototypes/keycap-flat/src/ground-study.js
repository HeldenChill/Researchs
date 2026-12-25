// Study page: all grounds as whole cells of the pixel board, level with the dirt around, their own material all the way down. With and without trees, from four sides.
import {pure,KINDS} from './forest.js';
import {clusterOf,stageOf,canvas} from './pixel-trees.js';
import {N,W,H,CLIFF,left,top,tile,sides,edge,shade,span} from './land.js';
import {GROUNDS} from './grounds.js';
import {sign,cellTile,cellSides} from './ground-art.js';
import {keySound} from './score-audio.js';

const $=id=>document.getElementById(id),calm=matchMedia('(prefers-reduced-motion: reduce)'),TALL=44,FLASH=400;
const kind=name=>KINDS.findIndex(k=>k.name===name),row=s=>s.trim().split(/\s+/);
// Two boards. A dot is a cell without a ground, or without a tree. A number after a tree is its age.
const boards=[
  {title:'All grounds',ground:row(`loam . sand . . twin  . meadow . . ash seedbed  . . burrow . . .  clay . . sunny . wild  . . . . . echo  warm well . burrow memory frost`),
   trees:row(`Oak3 Birch2 Yew4 . Rowan3 Aspen3  Aspen3 Rowan2 . Sequoia5 Aspen2 Linden3  Linden3 Oak4 Birch2 Hawthorn3 Maple3 .  Birch2 Aspen4 . Maple2 Oak3 Rowan3  Aspen2 . Oak3 Cypress3 Alder3 Elder3  Walnut0 Sequoia4 Oak3 Birch2 Sequoia5 Birch0`),soil:Array(36).fill(0)},
  {title:'Like a run',ground:row(`loam loam . . . .  loam . . well . .  . . twin . ash ash  . . . . . ash  . sunny . . . .  sunny sunny . frost . .`),
   trees:row(`Oak3 Maple2 Birch2 . . Linden3  . Oak1 Aspen4 Sequoia5 Maple3 .  Linden3 Birch1 Aspen3 Oak4 Birch2 Aspen1  . Maple3 Sequoia4 Linden2 Oak3 .  Oak2 Maple1 . . . .  . Oak0 . Birch0 Maple2 .`),soil:[0,0,0,0,0,0,0,0,0,8,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}
];
const HEAD=12,FOOT=31; // room above a tile in its picture, rows of the tile
// p = the place on screen, for the layers that run on.
const whole=(g,p,key,s,x,y)=>{cellSides(g,p,key,s,x,y);cellTile(g,p,key,s,x,y,turn)};
let turn=0,at=0,trees=true,rich=false,on='frost',cell=-1,flash=null,scale=2,ox=0,oy=0,queued=false,sound=true;
const thock=keySound(()=>sound&&navigator.userActivation?.hasBeenActive),stage=$('stage'),pen=stage.getContext('2d');
const treeOf=s=>{const [,name,age]=s.match(/^(\D+)(\d+)$/);return {...pure(name==='Fig'?6:kind(name)),age:+age,worn:0}};
const ask=()=>{if(!queued){queued=true;requestAnimationFrame(paint)}};
function fit(){
  const box=$('play').getBoundingClientRect(),r=devicePixelRatio||1,w=box.width*r,h=box.height*r;scale=Math.max(1,Math.floor(Math.min(w/(N*W+4),h/(N*H+CLIFF+TALL))));
  stage.width=Math.ceil(w/scale);stage.height=Math.ceil(h/scale);stage.style.width=stage.width*scale/r+'px';stage.style.height=stage.height*scale/r+'px';
  ox=Math.floor(stage.width/2)-W/2;oy=Math.floor((stage.height-(N*H+CLIFF+TALL))/2)+TALL;ask();
}
// skip = a ground left out, to count how much of it can be seen.
// The board can be turned. A place is where a cell is seen, spin gives the cell that lies there.
const spin=p=>{let x=p%N,y=Math.floor(p/N);for(let k=0;k<turn;k++)[x,y]=[y,N-1-x];return y*N+x};
function draw(g,skip){
  const {ground,soil,trees:list}=boards[at];g.imageSmoothingEnabled=false;g.fillStyle='#16181d';g.fillRect(0,0,stage.width,stage.height);
  // All cells from back to front, so each one covers the depth of those behind it. Only where the board ends it stays to be seen.
  const order=[...Array(36).keys()].sort((a,b)=>top(a)-top(b)||a-b);
  for(const p of order){const i=spin(p),key=ground[i]===skip?null:ground[i],x=ox+left(p),y=oy+top(p),s=shade(soil[i]+(rich?4:0));whole(g,p,GROUNDS[key]?key:null,s,x,y)}
  if(!skip)for(let p=0;p<36;p++)if(ground[spin(p)]===on)edge(g,ox+left(p),oy+top(p),'#ffffff','#ffffff30');
  for(const p of order){
    const i=spin(p);if(!trees||list[i]==='.')continue;const c=treeOf(list[i]),x=ox+left(p)+W/2,y=oy+top(p)+H/2,w=Math.max(4,[4,6,9,8][stageOf(c)]);
    for(const t of clusterOf(c)){g.fillStyle='#0000004d';g.fillRect(x+t.x-w+2,y+t.y-1,w*2,3);g.drawImage(t.img,x+t.x-22,y+t.y-46)}
  }
}
function paint(){
  queued=false;draw(pen);if(!flash)return;
  // It works now: the rim lights up once, the sign pops up in its place.
  const u=calm.matches?.3:(performance.now()-flash)/FLASH,{ground}=boards[at],{color}=GROUNDS[on];if(u>=1){flash=null;return ask()}
  const a=Math.round(200*(1-u)).toString(16).padStart(2,'0'),pop=u<.25?.4+u*3.6:u<.45?1.3-(u-.25)*1.5:1;
  for(let p=0;p<36;p++){
    const i=spin(p);if(ground[i]!==on)continue;const x=ox+left(p),y=oy+top(p);edge(pen,x,y,color,color+a);edge(pen,x,y-1,color);
    const c=canvas(11,11);sign(c.getContext('2d'),on,5,5);const z=Math.round(22*pop);pen.drawImage(c,x+32-z/2|0,y-6-z/2|0,z,z);
  }
  if(!calm.matches)ask();
}
const photo=key=>{const c=canvas(W,HEAD+FOOT+CLIFF),was=turn;turn=0;whole(c.getContext('2d'),35,key,0,0,HEAD);turn=was;return c};
const pictures=new Map(),picture=key=>{if(!pictures.has(key))pictures.set(key,photo(key).toDataURL());return pictures.get(key)};
const signUrl=key=>{const k='sign'+key;if(!pictures.has(k)){const c=canvas(11,11);sign(c.getContext('2d'),key,5,5);pictures.set(k,c.toDataURL())}return pictures.get(k)};
function list(){
  for(const k of ['plain','special'])$(k).innerHTML=Object.entries(GROUNDS).filter(([,x])=>x.kind===k).map(([key,x])=>'<button data-key="'+key+'" aria-pressed="'+(key===on)+'"><img alt="" src="'+picture(key)+'"><span>'+x.name+'</span></button>').join('');
}
function tell(){
  const x=GROUNDS[on];$('info').style.setProperty('--c',x.color);$('info').innerHTML='<img class="tile" alt="" src="'+picture(on)+'"><h2><img alt="" src="'+signUrl(on)+'">'+x.name+'</h2><p>'+x.text+'</p><small>'+(x.kind==='plain'?'Plain dirt':'Special ground')+'</small>';
  for(const b of document.querySelectorAll('[data-key]'))b.setAttribute('aria-pressed',b.dataset.key===on);
}
const pick=key=>{if(!GROUNDS[key]||key===on)return;on=key;tell();ask()},works=()=>{flash=performance.now();thock(9,.6);ask();if(calm.matches)setTimeout(()=>{flash=null;ask()},700)};
function show(){
  $('board').textContent=boards[1-at].title;$('trees').setAttribute('aria-pressed',trees);$('soil').setAttribute('aria-pressed',rich);list();tell();ask();
}
$('board').onclick=()=>{at=1-at;thock(4);show()};$('trees').onclick=()=>{trees=!trees;thock(-2);show()};$('soil').onclick=()=>{rich=!rich;thock(-4);show()};
$('turn').onclick=()=>{turn=(turn+1)%4;thock(1);ask()};
$('sound').onclick=()=>{sound=!sound;$('sound').setAttribute('aria-pressed',sound)};
for(const id of ['plain','special']){$(id).addEventListener('pointerover',e=>pick(e.target.closest('button')?.dataset.key));$(id).addEventListener('focusin',e=>pick(e.target.dataset.key));$(id).onclick=e=>{const b=e.target.closest('button');if(b){pick(b.dataset.key);works()}}}
// The cell under the pointer: its top, or its open side where the board ends.
const cellAt=e=>{
  const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)*stage.width/r.width-ox,y=(e.clientY-r.top)*stage.height/r.height-oy;
  const hit=(p,down)=>{const q=Math.floor(y-top(p))-down,[a,b]=q>=0&&q<31?span(q):[0,0];return x-left(p)>=a&&x-left(p)<b},all=[...Array(36).keys()];
  const p=all.find(p=>hit(p,0))??all.filter(p=>p%N===N-1||p>=N*N-N).sort((a,b)=>top(b)-top(a)).find(p=>Array.from({length:CLIFF},(_,k)=>k+1).some(k=>hit(p,k)));return p===undefined?-1:spin(p);
};
stage.onpointermove=e=>{const i=cellAt(e);if(i!==cell){cell=i;if(i>=0)pick(boards[at].ground[i])}stage.style.cursor=i>=0&&boards[at].ground[i]!=='.'?'pointer':''};
stage.onclick=e=>{const key=boards[at].ground[cellAt(e)];if(GROUNDS[key]){pick(key);works()}};
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;const key=e.key.toLowerCase();
  if(key==='b')$('board').click();else if(key==='t')$('trees').click();else if(key==='s')$('soil').click();else if(key==='r')works();else if(key==='q')$('turn').click();
});
// How many pixels of each ground are left to see on this board. Only used by the check.
window.seen=()=>{
  const pic=skip=>{const c=canvas(stage.width,stage.height),g=c.getContext('2d',{willReadFrequently:true});draw(g,skip);return new Uint32Array(g.getImageData(0,0,c.width,c.height).data.buffer)},was=on;on=null;const all=pic(),out={};
  for(const key of new Set(boards[at].ground))if(key!=='.'){const without=pic(key),n=boards[at].ground.filter(k=>k===key).length;let d=0;all.forEach((v,i)=>{d+=v!==without[i]});out[key]=Math.round(d/n)}on=was;return out;
};
// Per ground: share of its open side that is not plain earth, and pixels that stick out over its tile. Only used by the check.
window.depth=()=>Object.fromEntries(Object.keys(GROUNDS).map(key=>{
  const data=c=>new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer),own=data(photo(key)),c=canvas(W,HEAD+FOOT+CLIFF),g=c.getContext('2d');sides(g,35,0,0,HEAD);const earth=data(c);
  let all=0,other=0,over=0;earth.forEach((v,i)=>{if(v){all++;other+=own[i]!==0&&own[i]!==v}});for(let y=0;y<HEAD+FOOT;y++){const [a,b]=y<HEAD?[0,0]:span(y-HEAD);for(let x=0;x<W;x++)if(y<HEAD+16&&(x<a||x>=b)&&own[y*W+x])over++}
  return [key,{other:Math.round(100*other/all),over}];
}));
// How restless a picture is: of 100 pixels next to each other on the top, how many change color. dirt = the plain dirt beside it. Only used by the check.
window.busy=()=>{
  const of=c=>{const d=new Uint32Array(c.getContext('2d').getImageData(0,0,W,HEAD+FOOT).data.buffer);let n=0,all=0;for(let r=2;r<29;r++){const [a,b]=span(r);for(let x=a+3;x<b-4;x++)if(r<18||Math.abs(x-32)>7){all++;n+=d[(HEAD+r)*W+x]!==d[(HEAD+r)*W+x+1]}}return Math.round(1000*n/all)/10};
  const c=canvas(W,HEAD+FOOT);tile(c.getContext('2d'),35,0,0,HEAD);return {dirt:of(c),...Object.fromEntries(Object.keys(GROUNDS).map(key=>[key,of(photo(key))]))};
};
new ResizeObserver(fit).observe($('play'));show();
