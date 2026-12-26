// How the Spark family looks: light goes from the news to each listener, one icon stands over its head.
// Drawn from time alone, for the study page (events.js) and the game (breach.js). When things happen is in event-beats.js.
import {EVENTS,startOf} from './event-beats.js';
import {canvas,OUT} from './pixel-trees.js';
import {partIcon} from './icons.js';
import {arc,between,clamp,easeOutCubic,easeInOutCubic} from './pixel-fx.js';

export const sign=key=>partIcon('when',{when:{on:EVENTS[key].on}});
// A ring that runs over the ground.
export function ring(g,x,y,u,color,far=40){
  if(u<=0||u>=1)return;const r=6+far*easeOutCubic(u),n=Math.round(r*2.4);
  g.fillStyle=color;g.globalAlpha=1-between(u,.55,1);
  for(let k=0;k<n;k++){const a=k/n*Math.PI*2;g.fillRect(Math.round(x+Math.cos(a)*r)-1,Math.round(y+Math.sin(a)*r*.5)-1,2,2)}
  g.globalAlpha=1;
}
// A head of light with a tail, along the points at(0) to at(1).
export function comet(g,at,u,color){
  for(let k=6;k>=0;k--){const [x,y]=at(u-k*.06),w=k<1?5:k<3?4:k<5?3:2;g.fillStyle=OUT;g.fillRect(Math.round(x-w/2)-1,Math.round(y-w/2)-1,w+2,w+2);g.fillStyle=k?color:'#fffdf2';g.fillRect(Math.round(x-w/2),Math.round(y-w/2),w,w)}
}
const dab=(g,c,x,y,w,h=w)=>{g.fillStyle=c;g.fillRect(Math.round(x-w/2),Math.round(y-h/2),Math.round(w),Math.round(h))};
// The icon over a head, drawn and moved as the game always did it: no plate, a dark line around it, a short rise.
const heads=new Map();
function headSign(key){
  if(!heads.has(key)){
    const c=canvas(13,13),h=c.getContext('2d');
    for(const x of [0,1,2])for(const y of [0,1,2])h.drawImage(sign(key),x,y);
    h.globalCompositeOperation='source-in';h.fillStyle=OUT;h.fillRect(0,0,13,13);h.globalCompositeOperation='source-over';h.drawImage(sign(key),1,1);heads.set(key,c);
  }
  return heads.get(key);
}
const headIcon=(g,key,x,y)=>g.drawImage(headSign(key),Math.round(x)-6,Math.round(y)-6);

// middle(i) = where the middle of cell i stands on screen, N = cells in a row.
// under() draws one beat b of the moment m on the ground, over() in the air. set = the way of the light, t = now, on the clock of b.at.
export function sparkArt(middle,N){
  // A place [column, row], also between cells and on a turned board.
  const spotOf=([a,b])=>{const o=middle(0),x=middle(N-1),y=middle(N*(N-1));return [0,1].map(k=>o[k]+(a*(x[k]-o[k])+b*(y[k]-o[k]))/(N-1))};
  // Roots to many trees share their way: a far tree hangs on a nearer one where that is not much longer. listener -> the listener before it.
  const nets=new WeakMap(),cell=i=>[i%N,Math.floor(i/N)],apart=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
  function netOf(m){
    if(nets.has(m))return nets.get(m);
    const net=new Map(),deep=new Map(),far=i=>apart(startOf(m,i),cell(i));
    for(const i of m.to.map(l=>l.i).sort((a,b)=>far(a)-far(b)||a-b)){
      let best=far(i),by;for(const [j,d] of deep){const cost=apart(cell(i),cell(j))+.45*d;if(cost<best-1e-6){best=cost;by=j}}
      net.set(i,by);deep.set(i,by===undefined?far(i):deep.get(by)+apart(cell(i),cell(by)));
    }
    nets.set(m,net);return net;
  }
  // The way of the light: a function of 0 to 1.
  function wayOf(m,to,set){
    const a=spotOf(startOf(m,to)),b=middle(to);
    if(set==='split'&&m.to.length>1){
      const all=m.to.map(l=>middle(l.i)),mid=[0,1].map(k=>a[k]+.55*(all.reduce((s,p)=>s+p[k],0)/all.length-a[k])),line=(p,q,u)=>[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u+4];
      return Object.assign(k=>k<.45?line(a,mid,clamp(k/.45)):line(mid,b,clamp((k-.45)/.55)),{mid});
    }
    if(set==='root'){
      // From tree to tree. Each piece bends by its own end, so two roots on the same piece lie on each other.
      const stops=[to];for(let c=netOf(m).get(to);c!==undefined;c=netOf(m).get(c))stops.unshift(c);
      const at=[spotOf(startOf(m,stops[0])),...stops.map(middle)],legs=stops.map((c,j)=>{const [p,q]=[at[j],at[j+1]],d=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return {c,p,q,d}}),long=legs.reduce((n,l)=>n+l.d,0);
      return Object.assign(k=>{
        let left=clamp(k)*long,j=0;while(j<legs.length-1&&left>legs[j].d)left-=legs[j++].d;
        const {c,p,q,d}=legs[j],v=clamp(left/d),w=Math.sin(v*Math.PI)*(Math.sin(v*d*.13+c)*5+Math.sin(v*d*.29+c*2)*2);
        return [p[0]+(q[0]-p[0])*v-(q[1]-p[1])/d*w,p[1]+(q[1]-p[1])*v+(q[0]-p[0])/d*w*.7+4];
      },{long});
    }
    return k=>arc([a[0],a[1]+4],[b[0],b[1]+4],easeInOutCubic(clamp(k)),10);
  }
  // Crumbs, or a root, from the news to its listener. It grows with the light and leaves before newer news.
  function road(g,set,m,b,t){
    const grown=clamp((t-b.at)/b.grow),back=b.stay?0:1-clamp((b.at+b.ms-t)/140);if(grown<=0||back>=1)return;
    const way=wayOf(m,b.to,set),color=EVENTS[m.key].color,[p,q]=[way(0),way(1)],long=way.long??Math.hypot(q[0]-p[0],q[1]-p[1]);
    if(set==='trail'){
      // Evenly laid, each one dropped as the light passes over it.
      const n=Math.max(3,Math.round(long/8)),passed=easeInOutCubic(grown);
      for(let k=1;k<n;k++){const u=k/n;if(u>passed||u<back)continue;const [x,y]=arc(p,q,u,10);dab(g,OUT,x,y,7,5);dab(g,color,x,y,5,3);dab(g,'#fffdf2',x-1,y-1,2,1)}
      return;
    }
    // Wood of the roots in the score look. Thick at the news, thin at the listener, with small side roots.
    const n=Math.ceil(long/1.5),bits=[],side=[];
    for(let k=Math.floor(n*back);k<=n*grown;k++){
      const [x,y]=way(k/n),w=4.2-2.2*k/n;bits.push([x,y,w]);
      if(k>4&&k<n-4&&k%11===5){const s=k%2?1:-1,out=Math.min(6,n*grown-k);for(let j=1;j<=out;j++)side.push([x+j*(q[0]>p[0]?1:-1),y+s*j*.8,j>3?1:2])}
    }
    // The end opens into three thin ones, so it does not stop cut off.
    if(grown>=1&&!back){const [x,y]=way(1),s=Math.sign(q[0]-p[0])||1;for(const d of [-.7,.1,.8])for(let j=1;j<7;j++)side.push([x+s*j*1.3,y+d*j,j>3?1:2])}
    for(const [x,y,w] of side)dab(g,OUT,x,y,w+2,w+1);for(const [x,y,w] of bits)dab(g,OUT,x,y+.5,w+2,w*.7+3);
    for(const [x,y,w] of side)dab(g,'#8a5a34',x,y,w,1);for(const [x,y,w] of bits)dab(g,'#4a2e1e',x,y+1,w,w*.7+1);
    for(const [x,y,w] of bits)dab(g,'#8a5a34',x,y,w,w*.7);for(const [k,[x,y,w]] of bits.entries())if(k%7<5)dab(g,'#c99360',x,y-1,Math.max(1,w*.5),1);
  }
  // One ring over the board that reaches every listener at the moment it answers. Only on the board, never past its edge.
  function ripple(g,m,b,t){
    const u=(t-b.at)/b.ms;if(u<=0||u>=1)return;
    const [a,c]=startOf(m),color=EVENTS[m.key].color;
    for(const [late,size,shade] of [[.4,3,color+'80'],[0,5,color]]){
      const r=b.reach*u-late,n=Math.round(r*90);if(r<=.1)continue;
      g.globalAlpha=1-clamp((u-.8)/.2);
      for(let k=0;k<n;k++){const x=a+Math.cos(k/n*Math.PI*2)*r,y=c+Math.sin(k/n*Math.PI*2)*r;if(x<-.45||y<-.45||x>N-.55||y>N-.55)continue;const [px,py]=spotOf([x,y]);dab(g,shade,px,py,size,late?2:3)}
      g.globalAlpha=1;
    }
  }
  // The light on its way, over the trees.
  function runner(g,set,m,b,u){
    const color=EVENTS[m.key].color,way=wayOf(m,b.to,set);
    if(set==='carry'){
      // It runs along the ground, then jumps from the foot of the tree to its head.
      const k=clamp(u/.72),[x,y]=way(k),up=easeOutCubic(between(u,.72,1));
      if(k<1)for(let j=4;j>0;j--){const [p,q]=way(k-j*.09);dab(g,OUT,p,q,j<3?5:4);dab(g,color,p,q,j<3?3:2)}
      headIcon(g,m.key,x,y-7-Math.round(3*Math.abs(Math.sin(k*Math.PI*3)))-19*up);return;
    }
    comet(g,way,u,color);
    if(way.mid&&b.to===m.to[0].i)ring(g,way.mid[0],way.mid[1]+4,(u-.42)/.5,color,10);
  }
  return {
    under(g,set,m,b,t){if(b.kind==='road')road(g,set,m,b,t);else if(b.kind==='ripple')ripple(g,m,b,t)},
    over(g,set,m,b,t){
      const u=(t-b.at)/b.ms;if(u<0||u>=1)return;
      if(b.kind==='run')runner(g,set,m,b,u);
      // The game's own move takes 300 ms, then the icon stays a little to be read.
      if(b.kind==='head'){const [x,y]=middle(b.i),from=set==='carry'?1:easeOutCubic(clamp((t-b.at)/300));headIcon(g,m.key,x,y-26-Math.round(8*from))}
    }
  };
}
