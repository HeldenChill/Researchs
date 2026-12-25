// Pictures of a card: its trees, the parts of its rule, and a small board where the rule plays. Drawn from time alone.
import {canvas,clusterOf,sprite,draw,coat,FX,FY} from './pixel-trees.js';
import {N,W,H,tile,edge} from './land.js';
import {icon,partIcon,signIcon} from './icons.js';
import {ruleOf,doesOf,drift} from './words.js';
import {scene} from './scene.js';
import {stand,sink,network,birth,squeeze,strip,CREEP} from './life.js';
import {sprite as letters} from './score-looks.js';
import {number,arc,between,easeInQuad,easeOutCubic,easeOutBack} from './pixel-fx.js';

export function portrait(cell,w=50,h=42){
  const c=canvas(w,h),g=c.getContext('2d');for(const t of clusterOf({...cell,age:2,worn:0}))g.drawImage(t.img,w/2+t.x*.72-FX|0,h-9+t.y*.8-FY|0);return c;
}
// One tree of a kind, to name who gave an ability.
const minis=new Map();
export function mini(s){if(!minis.has(s)){const c=canvas(26,28);c.getContext('2d').drawImage(sprite('mini'+s,(b,rnd)=>draw[s](b,.8,coat(s),rnd)),13-FX,26-FY);minis.set(s,c)}return minis.get(s)}
// Arrows where luck changed a number: 1 better, -1 worse.
const head=(rows,color)=>letters(rows,{a:color}),UP=['...a...','..aaa..','.aaaaa.','aaaaaaa','..aaa..','..aaa..'];
export const arrows={1:head(UP,'#7dff8a'),'-1':head([...UP].reverse(),'#ff5a4a')};
// When, where and whom, then each ability with its number. kind = who gave an ability, told only when it was not the tree's own kind for all of them.
export function parts(cell){
  const d=drift(cell),luck=[d.when,d.range,0,...d.abilities];
  return [...['when','where','whom'].map(part=>({part,img:partIcon(part,ruleOf(cell))})),...doesOf(cell.genome).map((x,k)=>({part:x.sign,img:signIcon(x.sign),size:x.size,kind:cell.gift===null?null:k?cell.gift:cell.s}))].map((p,k)=>({...p,luck:luck[k]??0}));
}
const SEED=['...ab..','..aab..','.aaaab.','aAaaabb','aAaaabb','aaaaabb','.aaabb.','..abb..'];
export const goldSeed=letters(SEED,{a:'#ffd23e',A:'#fffbd0',b:'#b87412'}),noSeed=letters(SEED,{a:'#3a2226',A:'#3a2226',b:'#ff5a4a'});

// ---------- the small board ----------
const tiles=new Map(),ground=(j,lv)=>{const key=j*7+lv;if(!tiles.has(key)){const c=canvas(W,H);tile(c.getContext('2d'),j,lv,0,0);tiles.set(key,c)}return tiles.get(key)};
// Each ability has its turn, one after the other.
const LOOP=3400,TURN=850,later=cell=>TURN*(doesOf(cell.genome).length-1);
// Which sign the small board is showing right now: 0 when, 1 where, 2 whom, 3 and more = what it does. -1 none.
export function beatOf(cell,ms){const t=ms%(LOOP+later(cell));return t<250?-1:t<600?0:t<900?1:t<1150?2:t<1150+TURN+later(cell)?3+Math.floor((t-1150)/TURN):-1}
export const still=cell=>2000+later(cell); // the moment that is shown when nothing may move
const scenes=new WeakMap(),sceneOf=c=>{if(!scenes.has(c))scenes.set(c,scene(c));return scenes.get(c)};
const wide=sc=>Math.max(1,...sc.covered.map(j=>Math.max(Math.abs(j%N-2),Math.abs(Math.floor(j/N)-2)))); // how many cells it shows on each side
export const demoSize=cell=>[280,38+(2*wide(sceneOf(cell))+1)*H];
export const idle=cell=>!sceneOf(cell).hit.length;
export function demo(g,cell,ms){
  const sc=sceneOf(cell),{board,at,hit,edges,depth}=sc,R=wide(sc),end=LOOP+later(cell),t=ms%end;
  const turns=doesOf(cell.genome).map((x,k)=>({...x,cells:hit.filter(j=>sc.acts.get(j)?.includes(x.name)),act:between(t,1150+TURN*k,2000+TURN*k),fly:easeInQuad(between(t,1750+TURN*k,2250+TURN*k)),over:between(t,2000+TURN*k,2300+TURN*k),born:between(t,1150+TURN*k,2600+TURN*k)}));
  const on=(sign,j)=>turns.find(x=>x.sign===sign&&x.act>0&&x.cells.includes(j));
  const pop=between(t,250,520),reach=between(t,650,1050),out=between(t,end-250,end);
  const spot=j=>{const a=j%N-2,b=Math.floor(j/N)-2;return [140+(a-b)*W/2,36+R*H+H/2+(a+b)*H/2]}; // the tree stands in the middle
  const cells=[...board.keys()].filter(j=>Math.abs(j%N-2)<=R&&Math.abs(Math.floor(j/N)-2)<=R).sort((a,b)=>spot(a)[1]-spot(b)[1]);
  g.imageSmoothingEnabled=false;g.clearRect(0,0,g.canvas.width,g.canvas.height);
  for(const j of cells){const [x,y]=spot(j);g.drawImage(ground(j,on('feed',j)?.act>.6?2:1),x-W/2,y-H/2)}
  // Its reach lights up: gold where it does something.
  const lit=j=>edges.length?depth.get(j)<=reach*3:reach>0;
  if(reach>0&&out<1)for(const j of sc.covered)if(lit(j)){const [x,y]=spot(j);edge(g,x-W/2,y-H/2,hit.includes(j)?'#ffd23e':'#ffffff40',hit.includes(j)?'#ffd23e40':'')}
  {const [x,y]=spot(at);edge(g,x-W/2,y-H/2,'#ffffff','#ffffff24')}
  if(edges.length&&reach>0)network(g,edges,depth,reach*3*(1-out),spot);
  // The price of being woken, and what a Fig does, creep over the ground as on the big board.
  for(const [sign,why] of [['hurry','toll'],['strangle','strangle']])for(const x of turns)if(x.sign===sign&&x.act>0&&x.act<1)for(const j of x.cells)if(j!==at)network(g,[[at,j]],new Map([[j,1]]),Math.min(x.act/.26,(1-x.act)/.2),spot,CREEP[why]);
  for(const j of cells){
    const c=board[j];if(!c)continue;const [x,y]=spot(j),sunk=on('clear',j)?.act??0,held=on('strangle',j)?.act??0,jump=turns.find(q=>!['clear','strangle','child'].includes(q.sign)&&q.act>0&&q.act<.5&&q.cells.includes(j)),hop=jump?Math.round(6*Math.sin(jump.act*2*Math.PI)):j===at&&pop>0&&pop<1?Math.round(5*Math.sin(pop*Math.PI)):0;
    for(const q of clusterOf(c)){
      if(sunk){if(sunk<1)sink(g,q.img,x+q.x,y+q.y,sunk,j+q.k)}else if(held>0&&held<1)squeeze(g,q.img,x+q.x,y+q.y,held);else stand(g,q.img,x+q.x,y+q.y-hop);
    }
  }
  const [mx,my]=spot(at);
  for(const [n,{d,sign,worth,cells,act,fly,over,born}] of turns.entries())if(sign==='child'){ // two parents, or a dead tree whose seed rises from its stump
    for(const j of cells){const c=board[j];birth(g,c.dead?[spot(j),spot(j)]:[spot(at),spot(j)],[mx,g.canvas.height+12],c.dead?c:{...cell,by:[cell,c]},born)}
  }else if(sign==='strangle'||sign==='hurry'){
    for(const j of cells){const [x,y]=spot(j);if(act>0&&over<1)strip(g,board[j],x,y+H/2-5,[{years:worth,why:sign==='hurry'?'toll':'strangle',u:act}]);if(sign==='hurry'&&act>.1&&act<1)icon(g,sign,Math.round(x),Math.round(y-20-8*easeOutBack(between(act,.1,.5))))}
  }else if(sign==='points'){ // points come out of what it counts and fly to the tree
    for(const [k,j] of cells.entries()){const [x,y]=spot(j),n=d.amount?.times?d.amount.times*(board[j].dead?board[j].lived:board[j].age):d.amount,u=act-(k*.08);if(u<=.25||fly>=1)continue;number(g,'+'+n,fly?arc([x,y-20],[mx,my-30],fly,10):[x,y-20],11*(1+.6*(1-easeOutCubic(Math.min(1,(u-.25)*4)))),'gain')}
    if(fly>=1&&out<1)icon(g,'points',mx,Math.round(my-34-4*easeOutBack(between(t,2250,2500))));
  }else if(act>.1&&out<1&&!turns[n+1]?.act)for(const j of cells){const [x,y]=spot(j);icon(g,sign,Math.round(x),Math.round(y-20-8*easeOutBack(between(act,.1,.5))))}
  // What starts it stands over the tree until the rule has acted.
  if(pop>0&&turns[0].act<.6){const z=2*easeOutBack(pop),s=partIcon('when',ruleOf(cell)),w=Math.max(1,Math.round(11*z));g.fillStyle='#0b0d11';g.fillRect(Math.round(mx-w/2)-2,Math.round(my-46-w/2)-2,w+4,w+4);g.drawImage(s,Math.round(mx-w/2),Math.round(my-46-w/2),w,w)}
}
// ---------- cards and seeds in the air ----------
// node = a whole card, a seed or only its picture.
export function fly(node,[x,y],[tx,ty],ms,{turn=0,size=1,wait=0}={}){
  const e=node.cloneNode(true),dx=tx-x,dy=ty-y,move=(k,up,s,r)=>`translate(-50%,-50%) translate(${dx*k}px,${dy*k-up}px) rotate(${r}deg) scale(${s})`;
  e.className=(node.classList[0]??'')+' flying';delete e.dataset.id;Object.assign(e.style,{left:x+'px',top:y+'px'});document.body.append(e);
  e.animate([{transform:move(0,0,size,turn)},{transform:move(.5,46,size*1.12,turn*.4),offset:.5,easing:'ease-in'},{transform:move(1,0,size*.4,0)}],{duration:ms,delay:wait,easing:'ease-out',fill:'both'}).onfinish=()=>e.remove();
}
