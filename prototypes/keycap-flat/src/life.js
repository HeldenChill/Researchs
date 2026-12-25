// Pictures of a tree's life: growing, three ways to die, a stump leaving, roots, and the seed of a child.
// Everything is drawn from time alone: u runs from 0 to 1. x,y is the foot of one tree.
import {SW,SH,FX,FY,OUT,ROOT,kinds,tinted,topOf,random} from './pixel-trees.js';
import {easeInQuad,easeOutCubic,easeInOutCubic,easeOutBack,arc,between,clamp} from './pixel-fx.js';
import {sprite as letters} from './score-looks.js';
import {marksOf} from './forest.js';

const dot=(g,c,x,y,w,h=w)=>{g.fillStyle=c;g.fillRect(Math.round(x-w/2),Math.round(y-h/2),w,h)};
const speck=(g,c,x,y,w)=>{dot(g,OUT,x,y,w+2);dot(g,c,x,y,w)};
export const stand=(g,img,x,y,sx=1,sy=sx)=>g.drawImage(img,Math.round(x-FX*sx),Math.round(y-FY*sy),Math.round(SW*sx),Math.round(SH*sy));

// ---------- growing ----------
// The tree ducks, changes at the lowest point, then shoots up past its height and settles.
export const DUCK=.35;
export const spring=u=>{if(u<DUCK){const k=easeInQuad(clamp(u/DUCK));return [1+.3*k,1-.55*k]}const k=easeOutBack(clamp((u-DUCK)/(1-DUCK)));return [1.3-.3*k,.45+.55*k]};
export const rise=u=>{const k=easeOutBack(clamp(u));return [.45+.55*k,Math.max(.04,k)]};
// Leaves that drift down around a cell.
export function leaves(g,[x,y],u,colors,n=9,high=26){
  const rnd=random(Math.round(x*7+y));
  for(let j=0;j<n;j++){const a=rnd()*44-22,b=rnd()*high,late=rnd()*.35,v=clamp((u-late)/(1-late));if(v<=0||v>=1)continue;dot(g,colors[j%colors.length],x+a+Math.sin(v*9+j)*4,y-high+b-6*easeOutCubic(clamp(v*4))+v*v*(high-b+8),v<.8?3:2,2)}
}

// ---------- dying ----------
// Old age: the tree turns gray and crumbles from the top. Its dust falls to its foot.
// body = false leaves only dust, vines and sparks: the 3D board draws the tree itself.
export function crumble(g,img,x,y,u,seed,body=true){
  const first=topOf(img),cut=Math.min(FY,Math.round(first+(FY-first)*easeInQuad(between(u,.18,.92)))),rnd=random(seed*31+5),gray=tinted(img,'#8f8674',u<.1?.3:.65),sway=u<.3?Math.round(Math.sin(u*60)):0;
  if(body&&cut<FY)g.drawImage(gray,0,cut,SW,SH-cut,Math.round(x-FX)+sway,Math.round(y-FY)+cut,SW,SH-cut);
  for(let j=0;j<16;j++){
    const k=j/16,at=.18+.74*Math.sqrt(k),v=(u-at)*3.2,side=rnd()*2-1,wide=rnd()*7;if(v<=0)continue;
    const fall=Math.min((FY-first)*(1-k),46*v*v),down=fall>=(FY-first)*(1-k);
    if(!down||v<1.6)dot(g,['#b9ad97','#7d6f5c','#5a4e42'][j%3],x+side*(wide+9*Math.min(1,v)),y-(FY-first)*(1-k)+fall,down?2:3,2);
  }
}
// Two vines wind around a tree. The half that runs behind it is not drawn.
export function vines(g,img,x,y,{climb,sx,sy,shake}){
  const high=FY-topOf(img);
  for(const s of [0,Math.PI])for(let r=0;r<high*sy*climb;r+=.5){const a=r*.34+s,wide=(1.5+high*.27*Math.sin(Math.min(1,r/high/sy+.08)*Math.PI))*sx;if(Math.cos(a)<-.15)continue;const px=x+shake+Math.sin(a)*wide,py=y-r;dot(g,'#5a1f14',px,py+1,2);dot(g,'#e0703c',px,py,2,1)}
}
// Years are taken: vines climb, press, and let go again.
export const squeezed=u=>{const q=Math.sin(Math.PI*between(u,.3,.85));return {climb:Math.min(between(u,.05,.4),1-between(u,.72,1)),sx:1-.32*q,sy:1+.1*q,shake:q>0?Math.round(Math.sin(u*120)*q*1.2):0}};
export function squeeze(g,img,x,y,u){const p=squeezed(u);stand(g,img,x+p.shake,y,p.sx,p.sy);vines(g,img,x,y,p)}
// Killed by a tree: vines climb it, squeeze it, it breaks in two.
export function strangle(g,img,x,y,u,seed,body=true){
  const first=topOf(img),high=FY-first,side=seed%2?1:-1,climb=between(u,.22,.6),q=easeInOutCubic(between(u,.38,.7)),off=between(u,.7,1);
  if(off<=0){
    const shake=u>.38?Math.round(Math.sin(u*150)*1.4):0,sx=1-.42*q,sy=1+.14*q;if(body)stand(g,img,x+shake,y,sx,sy);vines(g,img,x,y,{climb,sx,sy,shake});return;
  }
  const half=Math.round(first+high*.5),fly=easeOutCubic(off);
  if(body&&off<.75){
    g.drawImage(img,0,0,SW,half,Math.round(x-FX+side*20*fly),Math.round(y-FY-15*Math.sin(Math.PI*Math.min(1,off*1.3))+22*off*off),SW,half);
    const low=Math.round((SH-half)*(1-off/.75));if(low>0)g.drawImage(img,0,SH-low,SW,low,Math.round(x-FX),Math.round(y-FY+SH-low),SW,low);
  }
  for(let j=0;j<9;j++){const a=j*2.4,far=6+22*fly*(.6+j%3*.25);if(off<.9)speck(g,['#fffdf2','#c2562f','#86634a'][j%3],x+Math.sin(a)*far,y-high*.4+Math.cos(a)*far*.6+26*off*off,off<.5?2:1)}
}
// The price of being woken was its last year: purple climbs from the ground, then the tree sags and melts.
export function rot(g,img,x,y,u,seed,body=true){
  const first=topOf(img),sick=tinted(img,'#8a3a94',.72),line=FY-(FY-first)*easeOutCubic(between(u,.02,.45)),k=easeInQuad(between(u,.35,1)),sy=1-.86*k,sx=1+.4*k,soft=2.4*between(u,.25,.6);
  for(let r=first;body&&r<SH;r+=2){const img2=r>=line?sick:img,o=Math.sin(r*.45+u*16+seed)*soft*(FY-r)/(FY-first);g.drawImage(img2,0,r,SW,2,Math.round(x-FX*sx+o),Math.round(y-(FY-r)*sy),Math.round(SW*sx),Math.max(1,Math.ceil(2*sy)))}
  for(let j=0;j<6;j++){const v=clamp((u-.15-j*.1)*2);if(v>0&&v<1)speck(g,j%2?'#cf74cf':'#e9a8ea',x+Math.sin(j*2.1+seed)*9,y-4-20*v,v<.6?2:1)}
}
export const dies={age:crumble,kill:strangle,toll:rot};
// A stump goes: its roots pull in, it sinks, the ground closes.
export function sink(g,img,x,y,u,body=true){
  const d=Math.round(12*easeInQuad(between(u,.25,1))),long=15*(1-easeInOutCubic(between(u,0,.7)));
  for(const [ink,w] of [[OUT,3],[ROOT,1]])for(const [a,b] of [[-1,.35],[1,.4],[-.5,-.45],[.7,-.4]])for(let r=4;r<4+long;r++)dot(g,ink,x+a*r+Math.sin(r*.8+a*4),y-1+b*r,w);
  if(body&&d<12)g.drawImage(img,0,0,SW,FY+1-d,Math.round(x-FX)+(u<.5?Math.round(Math.sin(u*55)):0),Math.round(y-FY)+d,SW,FY+1-d);
  for(let j=0;j<6;j++){const v=clamp((u-.4)*1.8);if(v>0&&v<1)dot(g,['#b9a184','#7d6a54'][j%2],x+(j-2.5)*(2+3*v),y-1-7*Math.sin(v*Math.PI)*(j%3+1)/3,2)}
}

// ---------- years of life ----------
// One mark for each year left, a shorter one for a part of a year. losses {years, why, u}: marks that come off the end and fall, u from 0 to 1. At first the strip stands there whole.
// gone {years, why}: years already taken by the last move. They stay past the end, in the color of their cause.
// The cause gives the color: vines, being woken, a birth.
export const LOSS={strangle:'#e0703c',toll:'#d98ae0',birth:'#ff8fa8'},CREEP={kill:'#c2562f',toll:'#a04aa8',strangle:'#c2562f'};
export function strip(g,cell,x,y,losses=[],gone=[]){
  const now=marksOf(cell),all=Math.min(15,now.full+now.part),whole=Math.min(15,gone.reduce((n,l)=>n+l.years,all)),w=Math.max(1,Math.ceil(whole-1e-9))*3-1,x0=Math.round(x-w/2),y0=Math.round(y);
  g.fillStyle='#4f6a66';g.fillRect(x0-3,y0-3,w+6,11);g.fillStyle=OUT;g.fillRect(x0-2,y0-2,w+4,9);
  // A mark stands on the lower edge, as tall as its part of the year.
  const marks=(from,to,color,dy)=>{for(let k=Math.floor(from+1e-9);k<to-1e-9;k++){const low=Math.round(5*Math.max(0,from-k)),high=Math.max(low+1,Math.round(5*Math.min(1,to-k)));g.fillStyle=color;g.fillRect(x0+3*k,y0+5-high+dy,2,high-low)}};
  let end=all;for(const {years,why,u} of losses){const from=Math.max(0,end-years);if(u<.15)continue;if(u<1){const dy=Math.round(16*easeInQuad(between(u,.35,1)));if(dy)marks(from,end,OUT,dy+1);marks(from,end,LOSS[why],dy)}end=from}
  marks(0,end,'#efe6d0',0);
  let from=all;for(const {years,why} of gone){const to=Math.min(15,from+years);marks(from,to,LOSS[why],0);from=to}
}
// Soil gets richer: blue drops sink into the ground.
export function drops(g,[x,y],u,n){for(let j=0;j<n;j++){const v=clamp(u*1.6-j*.12),a=(j*2-n+1)*5,by=(j%2)*4;if(v<=0||v>=1)continue;if(v<.6)speck(g,'#7fd2ff',x+a,y+by-18*(1-easeInQuad(v/.6)),2);else{const r=Math.round((v-.6)*14);dot(g,'#7fd2ff',x+a-r,y+by,2,1);dot(g,'#7fd2ff',x+a+r,y+by,2,1)}}}

// A thrown card lands: a ring of dust runs over the ground.
export function dust(g,[x,y],u){for(let j=0;j<14;j++){const a=j*Math.PI/7,r=8+22*easeOutCubic(u);if(u<.6+j%3*.15)dot(g,['#b9a184','#8d7a62','#d8c7a6'][j%3],x+Math.cos(a)*r,y+4+Math.sin(a)*r*.5-5*Math.sin(u*Math.PI),u<.5?3:2)}}

// ---------- roots ----------
// Lines from a tree to every tree it is joined to. grown counts steps away from the source, so they spread outward and pull back from the tips.
export function network(g,edges,depth,grown,middle,color=ROOT,straight=false){
  const lines=[];
  for(const [a,b] of edges){
    const t=clamp(grown-(depth.get(b)-1));if(t<=0)continue;
    const [ax,ay]=middle(a),[bx,by]=middle(b),dx=bx-ax,dy=by-ay,n=Math.max(Math.abs(dx),Math.abs(dy),1),bend=straight?0:(a*37+b*11)%9-4,line=[];
    for(let k=0;k<=Math.round(n*t);k++){const q=k/n,o=straight?0:Math.sin(q*Math.PI)*(bend+Math.sin(q*11+a)*2);line.push([ax+dx*q-dy/n*o,ay+dy*q+dx/n*o*.5+2]);if(!straight&&k%14===9)for(let s=1;s<5;s++)line.push([ax+dx*q-dy/n*o+(k%28<14?s:-s),ay+dy*q+dx/n*o*.5+2+s*.6])}
    lines.push(line);
  }
  for(const [ink,w] of [[OUT,4],[color,2]])for(const line of lines)for(const [x,y] of line)dot(g,ink,x,y,w);
}

// ---------- children ----------
const made=new Map();
// A seed in the colors of both parents.
const other=c=>c.by?.find(p=>p.s!==c.s)?.s??c.gift??c.s;
export function seedOf(c){
  const key=[c.s,other(c)].join();if(made.has(key))return made.get(key);
  const [a,b]=[c.s,other(c)].map(k=>kinds[k].leaf),img=letters(['....s..','...ss..','.aaabb.','aAaabbb','aAaabbb','aaaabbb','.aaabb.','..aab..'],{a:a[2],A:a[3],b:b===a?a[1]:b[2],s:'#abd16e'});made.set(key,img);return img;
}
// Two parents give pollen, a seed pops up between them and flies home.
export function birth(g,[a,b],goal,card,u){
  const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2-16],img=seedOf(card),halo=tinted(img,'#fffdf2',1),colors=[kinds[card.s].leaf[3],kinds[other(card)].leaf[3]];
  if(u<.5)for(const [k,p] of [a,b].entries())for(let j=0;j<7;j++){const v=clamp(u/.5*1.5-j*.07);if(v<=0||v>=1)continue;const [x,y]=arc([p[0],p[1]-16],mid,easeInOutCubic(v),8+j%3*6);speck(g,colors[k],x+Math.sin(v*8+j)*3,y,2)}
  if(u<.42)return;
  const pop=easeOutBack(between(u,.42,.6)),go=easeInQuad(between(u,.7,1)),[x,y]=go?arc([mid[0],mid[1]-16],goal,go,18):[mid[0],mid[1]-16*pop],s=pop*(go>.55?1:2),w=Math.max(1,Math.round(img.width*s*(go?Math.abs(Math.cos(go*9))*.6+.4:1))),h=Math.round(img.height*s),at=(p,dx,dy)=>g.drawImage(p,Math.round(x-w/2)+dx,Math.round(y-h/2)+dy,w,h);
  if(u<.66)for(let j=0;j<8;j++){const v=between(u,.44,.66),q=j*Math.PI/4;dot(g,'#fffbd0',mid[0]+Math.cos(q)*(6+13*v),mid[1]-14+Math.sin(q)*(5+9*v),v<.6?2:1)}
  for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]])at(halo,dx,dy);at(img,0,0);
}
