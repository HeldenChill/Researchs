// Ways to show a score without words. Every look plays the same clock (count, grow, hand over, multiply, pay) and only draws it differently.
//   held(g,p)            what a tree has so far. p: x,y middle of its tile, v points, pop 1 to 0 after a change, hub = a tree that collects,
//                        leaf / peak = the most points one tree / the collecting tree reaches, segs = where the points came from
//   fly(g,a,b,ms,hop,n)  n points on their way from a to b, landing at hop
import {number,ribbon,strike,arc,clamp,easeInQuad,easeOutCubic,easeInOutCubic} from './pixel-fx.js';

const INK='#0c1216',box=(g,c,x,y,w,h=w)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
// A small picture from letters, with a dark line around it.
export function sprite(rows,colors){
  const w=rows[0].length,c=Object.assign(document.createElement('canvas'),{width:w+2,height:rows.length+2}),g=c.getContext('2d'),each=f=>rows.forEach((r,y)=>[...r].forEach((k,x)=>k!=='.'&&f(k,x+1,y+1)));
  each((k,x,y)=>{box(g,INK,x-1,y,3,1);box(g,INK,x,y-1,1,3)});each((k,x,y)=>box(g,colors[k],x,y,1));return c;
}
const put=(g,c,x,y)=>g.drawImage(c,Math.round(x-c.width/2),Math.round(y-c.height/2));
// The smallest round unit that keeps a heap countable.
const unitFor=(v,most)=>{for(const u of [5,10,50,100,500,1000,5000,10000])if(v/u<=most)return u;return 50000};
const pieces=(v,u)=>v>0?Math.max(1,Math.round(v/u)):0;

const NUT=['..c..','.ccc.','ccccc','nnnhn','nnnnn','.nnn.','..n..'],acorn=sprite(NUT,{c:'#6b4423',n:'#c98a3d',h:'#f3c67e'}),golden=sprite(NUT,{c:'#c27a12',n:'#ffd23e',h:'#fffbd0'});
const bird=[['w.....w','.ww.ww.','..www..'],['..www..','.ww.ww.','w.....w']].map(r=>sprite(r,{w:'#fffdf2'})),goldBird=[['w.....w','.ww.ww.','..www..'],['..www..','.ww.ww.','w.....w']].map(r=>sprite(r,{w:'#ffd23e'}));
const part={count:'#90ffed',dirt:'#5fb4ff',boost:'#ff9a3c',wake:'#cf9bff'};

// A swarm of single pieces from a to b, one shortly after the other.
const swarm=(g,a,b,ms,hop,n,most,height,draw)=>{
  const k=Math.min(most,n);for(let j=0;j<k;j++){const u=clamp(ms/hop*1.4-.4*j/k);if(u>0&&u<1){const [x,y]=arc(a,b,easeInOutCubic(u),height+j%3*7);draw(x+(j%3-1)*4*Math.sin(Math.PI*u),y+(j%2)*3,j)}}
};
// The number of a collecting tree, gold once nothing more is added.
const label=(g,p,y)=>{if(p.hub)number(g,String(Math.round(p.v)),p.clear(p.x,y,String(Math.round(p.v)).length*8+4),(p.done?20:15)*(1+.6*p.pop),p.done?'total':'gain',1-.25*p.pop)};

export const looks=[
  {name:'Acorns',
    held(g,p){
      const u=unitFor(p.hub?p.peak:p.leaf,p.hub?40:30),n=pieces(p.v,u),img=u>(unitFor(p.leaf,30))?golden:acorn;let row=1;while(row*(row+1)/2<n)row++;
      const at=[];let y=p.y+9;
      for(let left=n;left>0;left-=row--,y-=5)for(let k=0;k<Math.min(left,row);k++)at.push([p.x+(k-(row-1)/2)*6,y-p.pop*(k%3)*3]);
      for(const [a,b] of at.reverse())put(g,img,a,b); // from the top down, so every cap shows
      label(g,p,y-12);
    },
    fly:(g,a,b,ms,hop,n)=>swarm(g,a,b,ms,hop,pieces(n,5),9,22,(x,y)=>put(g,acorn,x,y))},
  {name:'Rising tiles',rise:true,held(g,p){label(g,p,p.y-48)},
    fly:(g,a,b,ms,hop)=>ribbon(g,a,b,clamp(ms/hop),12,'#ffd23e')},
  {name:'Lines',mult:true,numbers:true,tail:330,
    held(g,p){number(g,String(Math.round(p.v)),[p.x,p.y-(p.hub?44:24)],(p.hub?20:13)*(1+.7*p.pop),p.done?'total':'gain',1-.25*p.pop)},
    fly(g,a,b,ms,hop,n,back){
      const t=clamp(ms/hop),fade=clamp((ms-hop)/330);if(back&&fade>.35)return;
      g.globalAlpha=1-fade;strike(g,a,b,easeOutCubic(t),back?'#90ffed':'#ffd23e');g.globalAlpha=1;
      if(ms<hop){const [x,y]=arc(a,b,easeInQuad(t),0);box(g,INK,x-3,y-3,7);box(g,'#fffdf2',x-2,y-2,5)}
    }},
  {name:'Spotlight',each:true,mult:true,numbers:true,
    held(g,p){number(g,String(Math.round(p.v)),[p.x,p.y-(p.hub?44:26)],(p.hub?22:16)*(1+.8*p.pop),p.done?'total':'gain',1-.3*p.pop)},
    fly(g,a,b,ms,hop,n,back){const u=clamp(ms/hop),[x,y]=arc(a,b,back?easeInQuad(u):easeInQuad(clamp(u*1.6-.6)),back?18:4);number(g,'+'+Math.round(n),[x,y-6],back?14:11,back?'gain':'total')}},
  {name:'Roots',roots:true,ground:true,
    under(g,p){
      const r=Math.sqrt(clamp(p.v/(p.hub?p.peak:p.leaf*2.5))),half=Math.round(3+12*r);
      for(let k=-half;k<=half;k++){const w=(half-Math.abs(k))*2+2;box(g,Math.abs(k)>half-2?'#fff3a8':p.pop>.4?'#fffbd0':'#ffc52e',p.x-w,p.y+k,w*2,1)}
    },
    held(g,p){if(p.hub)label(g,p,p.y-46);else number(g,String(Math.round(p.v)),[p.x,p.y-22],11*(1+.6*p.pop),'gain')},
    fly(g,a,b,ms,hop,n){const u=clamp(ms/hop),s=Math.round(3+Math.min(7,Math.sqrt(n)/2));for(const k of [3,2,1,0]){const [x,y]=arc(a,b,easeInOutCubic(clamp(u-k*.07)),0),w=Math.max(2,s-k);if(!k)box(g,INK,x-w/2-1,y-w/2-1,w+2);box(g,k?'#e09a1c':'#fff3a8',x-w/2,y-w/2,w)}}},
  {name:'Giant trees',giant:true,held(g,p){label(g,p,p.y-40-34*(p.size-1))},
    fly:(g,a,b,ms,hop,n)=>swarm(g,a,b,ms,hop,Math.ceil(n/4),16,20,(x,y,j)=>{box(g,INK,x-2,y-2,5,4);box(g,['#d8f58a','#8fd14f','#fff3a8'][j%3],x-1,y-1,3,2)})},
  {name:'Birds',sky:true,
    held(g,p){
      const u=unitFor(p.hub?p.peak:p.leaf,p.hub?150:30),n=pieces(p.v,u),wide=(p.hub?11:7)+Math.sqrt(n)*(p.hub?3.4:2.2),img=p.done?goldBird:bird;
      for(let j=0;j<n;j++){const r=Math.sqrt((j+.6)/n)*wide,a=p.now/(700+j%5*90)*(p.done?1.5:1)+j*2.39996;put(g,img[Math.floor(p.now/95+j)%2],p.x+Math.cos(a)*r*1.5,p.y-(p.hub?46:34)+Math.sin(a)*r*.62-p.pop*6)}
      label(g,p,p.y-58-wide*.62);
    },
    fly:(g,a,b,ms,hop,n)=>swarm(g,a,b,ms,hop,pieces(n,5),20,26,(x,y,j)=>put(g,bird[Math.floor(ms/70+j)%2],x,y))},
  {name:'Blocks',
    held(g,p){
      const u=unitFor(p.hub?p.peak:p.leaf,p.hub?150:40),row=p.hub?10:5,all=pieces(p.v,u),x=Math.round(p.x-row*2),base=Math.round(p.y-(p.hub?24:16)),high=Math.ceil(all/row);
      box(g,INK,x-2,base-high*4-1,row*4+3,high*4+3);
      let from=0,sum=0;for(const s of p.segs){sum+=s.v;const to=Math.min(all,Math.round(sum/u));for(let k=from;k<to;k++)box(g,p.pop>.5&&s===p.segs.at(-1)?'#fffdf2':part[s.name],x+k%row*4,base-3-Math.floor(k/row)*4,3);from=Math.max(from,to)}
      label(g,p,base-high*4-13);
    },
    fly:(g,a,b,ms,hop,n)=>swarm(g,a,b,ms,hop,pieces(n,5),18,20,(x,y)=>{box(g,INK,x-2,y-2,5);box(g,part.count,x-1,y-1,3)})},
  {name:'Numbers and list',list:true},
  // The five styles of the score study page. tell = which one, drawn by score-art.js.
  {name:'Merging',tell:4,roots:true},{name:'Receipt',tell:0},{name:'Two boxes',tell:1},{name:'One number',tell:2},{name:'Chain map',tell:3},
];
