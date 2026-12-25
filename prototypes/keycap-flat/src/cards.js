// Pictures of a card: its trees, the parts of its rule, and a small board where the rule plays. Drawn from time alone.
import {canvas,clusterOf,sprite,draw,coat,FX,FY} from './pixel-trees.js';
import {N,W,H,tile,edge} from './land.js';
import {icon,partIcon,signIcon} from './icons.js';
import {ruleOf,signsOf,sizesOf} from './words.js';
import {scene} from './scene.js';
import {stand,sink,network,birth} from './life.js';
import {sprite as letters} from './score-looks.js';
import {number,arc,between,easeInQuad,easeOutCubic,easeOutBack} from './pixel-fx.js';

export function portrait(cell,w=50,h=42){
  const c=canvas(w,h),g=c.getContext('2d');for(const t of clusterOf({...cell,age:2,worn:0}))g.drawImage(t.img,w/2+t.x*.72-FX|0,h-9+t.y*.8-FY|0);return c;
}
// One tree of a kind, to name who gave an ability.
const minis=new Map();
export function mini(s){if(!minis.has(s)){const c=canvas(26,28);c.getContext('2d').drawImage(sprite('mini'+s,(b,rnd)=>draw[s](b,.8,coat(s),rnd)),13-FX,26-FY);minis.set(s,c)}return minis.get(s)}
// When, where and whom, then each ability with its number. kind = who gave an ability, told only when it was not the tree's own kind for all of them.
export const parts=cell=>[...['when','where','whom'].map(part=>({part,img:partIcon(part,ruleOf(cell))})),...signsOf(cell).map((part,k)=>({part,img:signIcon(part),size:sizesOf(cell)[k],kind:cell.gift===null?null:k?cell.gift:cell.s}))];
const SEED=['...ab..','..aab..','.aaaab.','aAaaabb','aAaaabb','aaaaabb','.aaabb.','..abb..'];
export const goldSeed=letters(SEED,{a:'#ffd23e',A:'#fffbd0',b:'#b87412'}),noSeed=letters(SEED,{a:'#3a2226',A:'#3a2226',b:'#ff5a4a'});

// ---------- the small board ----------
const tiles=new Map(),ground=(j,lv)=>{const key=j*7+lv;if(!tiles.has(key)){const c=canvas(W,H);tile(c.getContext('2d'),j,lv,0,0);tiles.set(key,c)}return tiles.get(key)};
export const LOOP=3400,STILL=2000; // STILL = the moment that is shown when nothing may move
const scenes=new WeakMap(),sceneOf=c=>{if(!scenes.has(c))scenes.set(c,scene(c));return scenes.get(c)};
const wide=sc=>Math.max(1,...sc.covered.map(j=>Math.max(Math.abs(j%N-2),Math.abs(Math.floor(j/N)-2)))); // how many cells it shows on each side
export const demoSize=cell=>[280,38+(2*wide(sceneOf(cell))+1)*H];
export const idle=cell=>!sceneOf(cell).hit.length;
export function demo(g,cell,ms){
  const sc=sceneOf(cell),{board,at,hit,edges,depth}=sc,R=wide(sc),t=ms%LOOP,rule=ruleOf(cell),[sign]=signsOf(cell),step=rule.do.find(d=>d.verb==='add'&&!d.to),kill=sign==='clear';
  const pop=between(t,250,520),reach=between(t,650,1050),act=between(t,1150,2000),fly=easeInQuad(between(t,1750,2250)),out=between(t,LOOP-250,LOOP);
  const spot=j=>{const a=j%N-2,b=Math.floor(j/N)-2;return [140+(a-b)*W/2,36+R*H+H/2+(a+b)*H/2]}; // the tree stands in the middle
  const cells=[...board.keys()].filter(j=>Math.abs(j%N-2)<=R&&Math.abs(Math.floor(j/N)-2)<=R).sort((a,b)=>spot(a)[1]-spot(b)[1]);
  g.imageSmoothingEnabled=false;g.clearRect(0,0,g.canvas.width,g.canvas.height);
  for(const j of cells){const [x,y]=spot(j);g.drawImage(ground(j,sign==='feed'&&hit.includes(j)&&act>.6?2:1),x-W/2,y-H/2)}
  // Its reach lights up: gold where it does something.
  const lit=j=>edges.length?depth.get(j)<=reach*3:reach>0;
  if(reach>0&&out<1)for(const j of sc.covered)if(lit(j)){const [x,y]=spot(j);edge(g,x-W/2,y-H/2,hit.includes(j)?'#ffd23e':'#ffffff40',hit.includes(j)?'#ffd23e40':'')}
  {const [x,y]=spot(at);edge(g,x-W/2,y-H/2,'#ffffff','#ffffff24')}
  if(edges.length&&reach>0)network(g,edges,depth,reach*3*(1-out),spot);
  for(const j of cells){
    const c=board[j];if(!c)continue;const [x,y]=spot(j),mine=hit.includes(j),hop=mine&&!kill&&act>0&&act<.5?Math.round(6*Math.sin(act*2*Math.PI)):j===at&&pop>0&&pop<1?Math.round(5*Math.sin(pop*Math.PI)):0;
    for(const q of clusterOf(c)){
      if(mine&&kill&&act>0){if(act<1)sink(g,q.img,x+q.x,y+q.y,act,j+q.k)}else stand(g,q.img,x+q.x,y+q.y-hop);
    }
  }
  const [mx,my]=spot(at);
  if(sign==='child'){for(const j of hit)birth(g,[spot(at),spot(j)],[mx,g.canvas.height+12],{...cell,by:[cell,board[j]]},between(t,1150,2600))}
  else if(step){ // points come out of what it counts and fly to the tree
    for(const [k,j] of hit.entries()){const [x,y]=spot(j),n=step.amount?.times?step.amount.times*(board[j].age??0):step.amount,u=act-(k*.08);if(u<=.25||fly>=1)continue;number(g,'+'+n,fly?arc([x,y-20],[mx,my-30],fly,10):[x,y-20],11*(1+.6*(1-easeOutCubic(Math.min(1,(u-.25)*4)))),'gain')}
    if(fly>=1&&out<1)icon(g,'points',mx,Math.round(my-34-4*easeOutBack(between(t,2250,2500))));
  }else if(act>.1&&out<1)for(const j of hit){const [x,y]=spot(j);icon(g,sign,Math.round(x),Math.round(y-20-8*easeOutBack(between(act,.1,.5))))}
  // What starts it stands over the tree until the rule has acted.
  if(pop>0&&act<.6){const z=2*easeOutBack(pop),s=partIcon('when',rule),w=Math.max(1,Math.round(11*z));g.fillStyle='#0b0d11';g.fillRect(Math.round(mx-w/2)-2,Math.round(my-46-w/2)-2,w+4,w+4);g.drawImage(s,Math.round(mx-w/2),Math.round(my-46-w/2),w,w)}
}
// ---------- cards and seeds in the air ----------
// node = a whole card, a seed or only its picture.
export function fly(node,[x,y],[tx,ty],ms,{turn=0,size=1,wait=0}={}){
  const e=node.cloneNode(true),dx=tx-x,dy=ty-y,move=(k,up,s,r)=>`translate(-50%,-50%) translate(${dx*k}px,${dy*k-up}px) rotate(${r}deg) scale(${s})`;
  e.className=(node.classList[0]??'')+' flying';delete e.dataset.id;Object.assign(e.style,{left:x+'px',top:y+'px'});document.body.append(e);
  e.animate([{transform:move(0,0,size,turn)},{transform:move(.5,46,size*1.12,turn*.4),offset:.5,easing:'ease-in'},{transform:move(1,0,size*.4,0)}],{duration:ms,delay:wait,easing:'ease-out',fill:'both'}).onfinish=()=>e.remove();
}
