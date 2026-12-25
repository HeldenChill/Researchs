// Card faces, drawn pixel by pixel on the grid of the trees and shown two times as large.
// A dealt card is printed paper with one tree. A bred card says so in one of three ways, and always names both parents.
import {canvas,kinds,mix,random,topOf} from './pixel-trees.js';
import {icon,partIcon} from './icons.js';
import {ruleOf,doesOf,drift} from './words.js';
import {portrait,mini,arrows} from './cards.js';
import {strip} from './life.js';
import {sprite as letters} from './score-looks.js';

export const CW=66,CH=92,SIDE=6,FOOT=5; // the card, and the room around it for what sticks out
export const ways=['Parents','Two halves','Grown card'];
const EDGE='#1c1a26',PAPER='#efe6d0',CORNER={1:[1],2:[2,1],3:[3,1,1]};
const rect=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
// A box with stairs for corners.
const box=(g,x,y,w,h,c,r=2)=>{const cut=CORNER[r];g.fillStyle=c;g.fillRect(x,y+r,w,h-2*r);cut.forEach((n,i)=>{g.fillRect(x+n,y+i,w-2*n,1);g.fillRect(x+n,y+h-1-i,w-2*n,1)})};
const hue=k=>(kinds[k].name==='Linden'?kinds[k].bloom:kinds[k].leaf)[kinds[k].name==='Linden'?1:2];
const seam=y=>Math.round(33+(46-y)*.32); // where the second half begins in a row
const inside=(g,x,y,w,h,r,paint)=>{const c=canvas(w,h),p=c.getContext('2d');box(p,0,0,w,h,'#000',r);p.globalCompositeOperation='source-in';const q=canvas(w,h);paint(q.getContext('2d'));p.drawImage(q,0,0);g.drawImage(c,x,y)};
const LEAF=['...oooo...','.ooaaabo..','oaaaabbbo.','oaabbbbbbo','.obbbbbbbo','..obbbbbo.','...ooooo..'];
const leaf=k=>letters(LEAF,{a:mix(hue(k),'#ffffff',.35),b:hue(k),o:kinds[k].leaf[0]});

// The smallest digits: three dots wide, five high.
const FONT={0:['aaa','a.a','a.a','a.a','aaa'],1:['.a.','aa.','.a.','.a.','aaa'],2:['aaa','..a','aaa','a..','aaa'],3:['aaa','..a','.aa','..a','aaa'],4:['a.a','a.a','aaa','..a','..a'],5:['aaa','a..','aaa','..a','aaa'],6:['aaa','a..','aaa','a.a','aaa'],7:['aaa','..a','..a','.a.','.a.'],8:['aaa','a.a','aaa','a.a','aaa'],9:['aaa','a.a','aaa','..a','aaa'],'+':['...','.a.','aaa','.a.','...'],'×':['...','a.a','.a.','a.a','...'],'.':['.','.','.','.','a']};
function tiny(g,text,cx,y){const rows=[...text].map(k=>FONT[k]),w=rows.reduce((n,r)=>n+r[0].length+1,-1);let x=Math.round(cx-w/2);g.fillStyle='#ffd23e';for(const r of rows){r.forEach((line,b)=>[...line].forEach((k,a)=>k==='a'&&g.fillRect(x+a,y+b,1,1)));x+=r[0].length+1}}

function scenery(g,a,b,seed){
  // Sky in two tones with a woven edge between them, then grass and soil.
  const rnd=random(seed),sky=k=>[mix(hue(k),'#d8ece8',.5),mix(hue(k),'#fff3d2',.66)];
  for(let y=0;y<40;y++)for(let x=0;x<56;x++){const s=sky(x+5>=seam(y+13)?b:a),low=y>17||y>13&&(x+y)%2===0;rect(g,x,y,1,1,s[low?1:0])}
  rect(g,0,30,56,10,'#7a6248');for(let x=0;x<56;x++){const h=rnd()<.3?2:1;rect(g,x,30-h,1,h+2,'#587a43');if(rnd()<.25)rect(g,x,32,1,1,'#587a43')}
  for(let n=0;n<14;n++)rect(g,Math.floor(rnd()*56),34+Math.floor(rnd()*6),rnd()<.4?2:1,1,rnd()<.5?'#5d4936':'#957a5b');
}
// What it does, one box for each ability with its number, in the corner that stays visible when cards overlap.
// An ability from the other parent has that parent's color.
export function corner(g,cell,luck){
  const arrow=(n,x,y)=>n&&g.drawImage(arrows[n],x,y);
  let y=-4;doesOf(cell.genome).forEach(({sign,size},k)=>{const h=size?26:20;box(g,-4,y,20,h,EDGE,2);box(g,-2,y+2,16,h-4,mix(hue(k&&cell.gift!==null?cell.gift:cell.s),EDGE,.62),1);icon(g,sign,6,y+10);if(size)tiny(g,size,6.5,y+17);arrow(luck.abilities[k]??0,11,y+h-9);y+=h-1});
}
export function parents(g,a,b){
  box(g,4,-27,58,34,EDGE,3);
  inside(g,6,-25,54,30,2,p=>{for(const [k,x] of [[a,0],[b,27]]){rect(p,x,0,27,30,mix(hue(k),'#f4f6dc',.6));rect(p,x,22,27,8,'#587a43');p.drawImage(mini(k),x+1,-3)};rect(p,26,0,2,30,EDGE)});
}
export function face(cell,bred=false,way=0){
  const [a,b]=(cell.by??[cell,cell]).map(p=>p.s).sort((x,y)=>(y===cell.s)-(x===cell.s)),top=bred&&way===0?27:SIDE+3,c=canvas(CW+2*SIDE,top+CH+FOOT),g=c.getContext('2d'),rnd=random(99+a*13+b*7),halves=bred&&way===1,grown=bred&&way===2;
  g.translate(SIDE,top);const luck=drift(cell),arrow=(n,x,y)=>n&&g.drawImage(arrows[n],x,y);
  if(bred&&way===0){ // the parents look over the edge of the card
    parents(g,a,b);
  }
  if(grown)for(const x of [9,24,40,55]){rect(g,x,90,4,4,EDGE);rect(g,x+1,90,2,3,'#7d5a38')} // it still has roots
  box(g,0,0,CW,CH,EDGE,3);
  inside(g,2,2,62,88,2,p=>{
    if(halves)for(let y=0;y<88;y++){const x=seam(y+2)-2,tone=k=>mix(hue(k),PAPER,.3);rect(p,0,y,x,1,tone(a));rect(p,x,y,62-x,1,tone(b))}
    else rect(p,0,0,62,88,grown?'#94704a':PAPER);
    if(grown)for(let n=0;n<70;n++){const x=Math.floor(rnd()*62),y=Math.floor(rnd()*88);rect(p,x,y,1,4+Math.floor(rnd()*9),rnd()<.6?'#7f5d3b':'#ab8559')}
    else for(let n=0;n<26;n++)rect(p,Math.floor(rnd()*62),Math.floor(rnd()*88),1,1,'#00000012');
    rect(p,0,0,62,1,'#ffffff70');rect(p,0,0,1,88,'#ffffff50');rect(p,0,86,62,2,'#00000026');rect(p,60,0,2,86,'#0000001c');
  });
  box(g,3,13,60,43,EDGE,1);
  inside(g,5,14,56,40,1,p=>{scenery(p,halves?a:cell.s,halves?b:cell.s,7+a*31+b);const pic=portrait(cell);p.drawImage(pic,3,Math.max(-4,-topOf(pic)))});
  // Years it can live, under the trees.
  strip(g,{...cell,age:0,worn:0},33,49);arrow(luck.life,33+Math.min(12,cell.genome.lifespan)*1.5+3|0,46);
  // When, where, whom.
  ['when','where','whom'].forEach((part,k)=>{const x=8+k*17;box(g,x,73,15,15,EDGE,1);rect(g,x+1,74,13,13,EDGE);g.drawImage(partIcon(part,ruleOf(cell)),x+2,75);arrow([luck.when,luck.range,0][k],x+9,68)});
  if(grown){for(const [x,y] of [[-6,28],[-5,42],[62,20],[61,36],[13,-6],[21,-8],[29,-6],[38,-8],[46,-6],[54,-7],[61,-3],[17,-3],[34,-3],[50,-3],[60,5]])g.drawImage(leaf(x<30?a:b),x-1,y)}
  if(bred)icon(g,'child',33,way===0?-6:halves?63:-3);
  corner(g,cell,luck);
  return c;
}
export {EDGE,PAPER,rect,box,inside,hue,tiny,scenery};
const MARK=['.oooo.','oo..oo','....oo','...oo.','..oo..','..oo..','......','..oo..','..oo..'];
export function pile(){ // the face-down cards that every new year is dealt from
  const c=canvas(CW+10,CH+10),g=c.getContext('2d');
  for(const [n,k] of [8,4,0].entries()){box(g,k,8-k,CW,CH,EDGE,3);if(n<2)inside(g,k+2,10-k,62,88,2,p=>rect(p,0,0,62,88,'#2f4a45'))}
  inside(g,2,10,62,88,2,p=>{rect(p,0,0,62,88,PAPER);rect(p,3,3,56,82,'#3f655d');for(let y=3;y<85;y++)for(let x=3;x<59;x++){const d=(Math.abs((x+y)%12-6)===0)||(Math.abs((x-y+120)%12-6)===0);if(d)rect(p,x,y,1,1,'#5b877c')}rect(p,3,3,56,1,'#2f4a45');rect(p,3,3,1,82,'#2f4a45')});
  box(g,18,36,30,36,EDGE,2);box(g,20,38,26,32,'#ffd23e',1);const q=letters(MARK,{o:EDGE});g.imageSmoothingEnabled=false;g.drawImage(q,24,41,18,27);return c;
}
// Light on the card under the pointer: slanted bars made of steps.
export function glint(){const c=canvas(CW,CH),g=c.getContext('2d');for(let y=0;y<CH;y++){const x=Math.round(46-y*.42);rect(g,x,y,9,1,'#ffffff70');rect(g,x+12,y,3,1,'#ffffff50')}return c}
export const pin=letters(['..oooo..','.orrRRo.','.orrRRo.','..orRo..','.orrRRo.','orrrrRRo','oooooooo','...ww...','...ww...','...w....'],{o:EDGE,r:'#ff6a5a',R:'#c23a3a',w:'#c9d2d8'});
export const asleep=letters(['oooooooo......','owwwwwwo......','ooooowwo......','...owwo.......','..owwoooooooo.','.owwoooowwwwo.','owwwwwwooowwo.','oooooooo.owwo.','........owwoo.','........owwwwo','........oooooo'],{o:EDGE,w:'#e4f4ff'});
