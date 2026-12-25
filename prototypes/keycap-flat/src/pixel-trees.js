// The trees of the pixel board. All sprites are drawn here, none are copied.
// One cell holds a small cluster: the fuller the cluster, the older the tree.
import {lifeLeft} from './forest.js';

export const OUT='#0c1216',ROOT='#8a5a34';
export const random=seed=>()=>(seed=(seed*16807+11)%2147483647)/2147483647;
export const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
export const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});

// leaf: dark to light. The color is the group: green = broadleaf, dark blue-green = conifer, pink = flowering, silver = pioneer.
const BARK=['#33211d','#5f4232','#86634a'],PALE=['#6f6b66','#c9c2b1','#f1ead8'],RED=['#43201c','#7d3f2c','#b0673f'];
export const kinds=[
  {name:'Oak',leaf:['#1b3423','#2a5430','#417a3a','#69a04b']},
  {name:'Birch',leaf:['#5b6d74','#8d9fa5','#c1ced0','#eef4f3'],bark:PALE},
  {name:'Aspen',leaf:['#4f6660','#7f9a92','#b3c8c0','#e3efe8'],bark:PALE},
  {name:'Linden',leaf:['#28503a','#3c7a4a','#5fa45c','#93c97a'],bloom:['#a5506f','#d77f95','#f2b3bb','#fde0dc']},
  {name:'Rowan',leaf:['#6d2a46','#a54762','#d9737f','#f3a99f'],bloom:['#8e1f2c','#e23b35','#ff7a5c','#ffb08a']},
  {name:'Walnut',leaf:['#46525a','#6f7f88','#a1b0b7','#d3dee2'],bloom:['#1d1512','#4a3226','#7d5a40','#a8825c']},
  {name:'Fig',leaf:['#5a2145','#8f3c66','#c46a8f','#eeb0c2']},
  {name:'Yew',leaf:['#0f2833','#184149','#285f62','#468a82']},
  {name:'Alder',leaf:['#4d5a58','#7a8a86','#a9b8b2','#d7e2db']},
  {name:'Elder',leaf:['#77878f','#aab9bf','#d3dde0','#f2f6f6'],bloom:['#77878f','#aab9bf','#d3dde0','#f2f6f6'],bush:['#3c4a52','#5b6c76','#7f919a','#a3b3ba']},
  {name:'Hawthorn',leaf:['#23422a','#3a6a2e','#5f933d','#95bf5a']},
  {name:'Maple',leaf:['#2c5426','#4b8530','#79b045','#b3d76c']},
  {name:'Sequoia',leaf:['#143236','#225450','#377a6c','#5ca68c'],bark:RED},
  {name:'Cypress',leaf:['#0d2b3a','#17465a','#2a677a','#4f96a0']}
];
// Where the trees of a full cell stand: across, down, size. The first ones are planted first.
export const stands=[
  [[1,2,1],[-14,-1,.8],[13,-3,.8]],
  [[-3,3,1],[10,1,.95],[-14,0,.9],[3,-6,.9],[17,-2,.8],[-9,-5,.8]],
  [[-8,3,1],[8,4,.95],[0,-5,.95],[16,-2,.85],[-17,-2,.8]],
  [[0,4,1],[-13,-1,.9],[12,-2,.9]],
  [[-9,2,1],[10,3,.95],[1,-6,.9]],
  [[-9,1,1],[11,2,.92]],
  [[0,3,1],[-16,-3,.55],[16,-3,.6]],
  [[0,5,1],[-13,0,.9],[13,0,.95],[0,-6,.9]],
  [[-9,3,1],[8,4,.95],[1,-5,.95],[17,-2,.75]],
  [[-10,2,1],[8,4,1],[0,-5,.9],[17,-2,.8]],
  [[-8,2,1],[11,3,.95],[3,-6,.8]],
  [[0,3,1],[-14,-1,.78],[14,-3,.74]],
  [[0,4,1],[-14,1,.6],[14,-1,.56]],
  [[-5,4,1],[6,3,.95],[-16,0,.88],[16,-2,.88],[1,-6,.92]]
];
export const SW=44,SH=50,FX=22,FY=46; // one tree sprite and its foot
function brush(rnd){
  const p=Array(SW*SH).fill(null),put=(x,y,c)=>{x=Math.round(x)+FX;y=Math.round(y)+FY;if(x>0&&y>0&&x<SW-1&&y<SH-1)p[y*SW+x]=c};
  // A round clump of leaves, lit from the upper left.
  const clump=(cx,cy,rx,ry,c)=>{
    for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){
      const a=(x-cx)/rx,b=(y-cy)/ry;if(a*a+b*b>1.02)continue;
      const l=-.5*a-.8*b+(rnd()-.5)*.34;put(x,y,c[l>.56?3:l>.08?2:l>-.5?1:0]);
    }
  };
  const trunk=(h,w,c,x=0)=>{for(let y=0;y<h;y++)for(let i=0;i<w;i++)put(x+i-(w-1)/2,-y,c[i?(i===w-1?0:1):2])};
  // One layer of a conifer: a triangle with a ragged hem.
  const skirt=(top,h,half,c)=>{for(let y=0;y<h;y++){const r=Math.max(.5,half*(y+1)/h+(y===h-1?0:(y%2)*.6));for(let x=Math.ceil(-r);x<=r;x++){if(y===h-1&&(x&1)&&Math.abs(x)<r-1)continue;put(x,top+y,c[y>=h-2?0:x<-r*.35?3:x<r*.3?2:1])}}};
  return {p,put,clump,trunk,skirt};
}
export const draw=[
  ({clump,trunk},k,c)=>{trunk(7*k,k>.7?4:2,c.bark);clump(6*k,-10*k,7*k,5.5*k,c.leaf);clump(-6*k,-10*k,7*k,5.5*k,c.leaf);clump(0,-14*k,9*k,6.5*k,c.leaf)},
  ({clump,trunk,put},k,c)=>{trunk(10*k,2,c.bark);put(0,-3*k,BARK[0]);put(1,-6*k,BARK[0]);clump(0,-15*k,4*k,9*k,c.leaf)},
  ({clump,trunk},k,c)=>{trunk(14*k,2,c.bark);clump(0,-18*k,6.4*k,6*k,c.leaf)},
  ({clump,trunk},k,c)=>{const top=c.bloom;trunk(6*k,k>.7?3:2,c.bark);clump(0,-9*k,8*k,5.5*k,c.leaf);clump(0,-14*k,6.8*k,5.5*k,top);clump(0,-19*k,4.2*k,5*k,top);clump(0,-23*k,1.6*k,3*k,top)},
  ({clump,trunk,put},k,c,rnd)=>{trunk(8*k,k>.7?3:2,c.bark);clump(0,-14*k,8*k,7.5*k,c.leaf);const red=c.bloom;for(const [x,y] of [[-5,-10],[0,-8],[5,-11],[-2,-14],[3,-15],[-5,-16]]){put(x*k,y*k,red[1]);if(k>.6){put(x*k+1,y*k,red[1]);put(x*k,y*k+1,red[0]);put(x*k+1,y*k+1,red[0]);put(x*k,y*k,red[2])}}},
  // Walnut: one broad dome with dark nuts.
  ({clump,trunk,put},k,c)=>{trunk(9*k,k>.7?4:2,c.bark);clump(-5*k,-12*k,8*k,5*k,c.leaf);clump(6*k,-12*k,8*k,5*k,c.leaf);clump(0,-16*k,11*k,6*k,c.leaf);
    for(const [x,y] of [[-9,-12],[-3,-10],[4,-11],[10,-13],[-5,-17],[2,-18],[7,-17]]){put(x*k,y*k,c.bloom[1]);if(k>.6){put(x*k+1,y*k,c.bloom[0]);put(x*k,y*k+1,c.bloom[0]);put(x*k+1,y*k+1,c.bloom[0])}}},
  ({clump,trunk,put},k,c)=>{trunk(13*k,k>.7?3:2,c.bark);if(k>.7)for(const s of [-1,1])for(let y=0;y<9;y++){put(s*(6-y*.55),-y,c.bark[s<0?2:0]);put(s*(10-y*.35),-y,c.bark[1])}
    clump(0,-12*k,15*k,4.2*k,c.leaf);clump(-1,-19*k,10*k,4*k,c.leaf);clump(0,-24.5*k,5*k,2.8*k,c.leaf)},
  ({skirt,trunk},k,c)=>{trunk(4*k,2,c.bark);skirt(-12*k,9*k,8*k,c.leaf);skirt(-20*k,9*k,6*k,c.leaf);skirt(-27*k,8.5*k,4*k,c.leaf)},
  // Alder: a round crown on three stems.
  ({clump,put},k,c)=>{for(const s of [-1,0,1])for(let y=0;y<=9*k;y++){put(s*(1+y*.42),-y,c.bark[1-s]);if(k>.7&&!s)put(1,-y,c.bark[0])}clump(0,-14*k,8*k,7*k,c.leaf)},
  ({clump,put},k,c,rnd)=>{const g=c.bush,f=c.bloom;clump(0,-5*k,9*k,5.5*k,g);for(const [x,y] of [[-5,-7],[4,-8],[0,-4],[7,-4],[-1,-11]])clump(x*k,y*k,3*k,2*k,f)},
  ({clump,trunk,put},k,c)=>{trunk(8*k,k>.7?3:2,c.bark);if(k>.7){put(-3,-7,c.bark[1]);put(-4,-8,c.bark[1]);put(3,-6,c.bark[0]);put(4,-7,c.bark[0])}clump(4*k,-11*k,8*k,4*k,c.leaf);clump(-5*k,-12*k,7.5*k,4*k,c.leaf);clump(0,-15*k,8*k,4*k,c.leaf)},
  // Maple: five points, like its leaf.
  ({clump,trunk},k,c)=>{trunk(7*k,k>.7?3:2,c.bark);clump(-8*k,-9*k,4.4*k,2.8*k,c.leaf);clump(8*k,-9*k,4.4*k,2.8*k,c.leaf);clump(-9.5*k,-16*k,4.6*k,3*k,c.leaf);clump(9.5*k,-16*k,4.6*k,3*k,c.leaf);clump(0,-23*k,3*k,5*k,c.leaf);clump(0,-14*k,8*k,7*k,c.leaf)},
  // Sequoia: a giant, most of it trunk.
  ({skirt,trunk,put},k,c)=>{trunk(26*k,k>.7?6:k>.5?4:2,c.bark);if(k>.7)for(const s of [-1,1]){put(s*4,0,c.bark[s<0?2:0]);put(s*4,-1,c.bark[s<0?2:0]);put(s*5,0,c.bark[1])}skirt(-23*k,7*k,7*k,c.leaf);skirt(-30*k,8*k,5.6*k,c.leaf);skirt(-36*k,7*k,3.6*k,c.leaf)},
  // Cypress: a flame from the ground up.
  ({clump,trunk},k,c)=>{trunk(3*k,2,c.bark);clump(0,-9*k,4.4*k,7*k,c.leaf);clump(0,-17*k,3.6*k,8*k,c.leaf);clump(0,-25*k,1.8*k,6*k,c.leaf)}
];
export function bare({put,trunk},k,c){
  trunk(9*k,k>.7?3:2,c.bark);
  for(const [x,y,dx,n] of [[0,-9,0,6],[-1,-6,-1,6],[1,-8,1,6],[-4,-10,0,4],[4,-12,0,3]])for(let i=0;i<n*k;i++)put(x*k+dx*i,(y*k-i),c.bark[dx>0?0:1]);
  if(k>.6)for(const [x,y] of [[-7,-13],[-4,-15],[5,-15],[1,-16]]){put(x*k,y*k,c.leaf[1]);put(x*k+1,y*k,c.leaf[2])}
}
export function stump({put},k,c){
  for(let y=0;y<5;y++)for(let x=-4;x<=3;x++)put(x,-y,c[x<-1?2:x>1?0:1]);
  for(let x=-4;x<=3;x++){put(x,-5,c[3]);if(x>-4&&x<3)put(x,-6,c[3])}
  put(-1,-5,c[1]);put(0,-5,c[1]);put(-5,0,c[1]);put(4,0,c[0]);
}
// Leaves that lie around a stump, in the colors the tree had. Of a bred tree, half of them are from the other kind.
export const litter=c=>[c.s,c.gift??c.s].map(k=>kinds[k].bloom??kinds[k].leaf);
const fallen=({put},rnd,colors)=>{for(let n=0;n<9;n++){const l=colors[n%2],x=Math.round((n%2?1:-1)*(5+rnd()*8)),y=Math.round(rnd()*5)-2;put(x,y,l[2]);put(x+1,y,l[3]);put(x,y+1,l[1])}};
const cache=new Map();
export function sprite(key,paint){
  if(cache.has(key))return cache.get(key);
  let seed=7;for(const ch of key)seed=seed*31+ch.charCodeAt(0)&0xffffff;
  const rnd=random(seed+1),b=brush(rnd),c=canvas(SW,SH),g=c.getContext('2d');paint(b,rnd);
  b.p.forEach((v,i)=>{
    const on=j=>b.p[j]; // a dark line around everything keeps a tree readable on any ground
    if(!v&&(on(i-1)||on(i+1)||on(i-SW)||on(i+SW)))v=OUT;
    if(v){g.fillStyle=v;g.fillRect(i%SW,Math.floor(i/SW),1,1)}
  });
  cache.set(key,c);return c;
}
// The same sprite, pulled toward one color.
const dyed=new Map();
export function tinted(img,color,a){
  if(!dyed.has(img))dyed.set(img,new Map());const all=dyed.get(img),key=color+a;if(all.has(key))return all.get(key);
  const c=canvas(img.width,img.height),g=c.getContext('2d');g.drawImage(img,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=color;g.fillRect(0,0,c.width,c.height);all.set(key,c);return c;
}
// The first row of a sprite that is not empty.
const tops=new Map();
export function topOf(img){
  if(!tops.has(img)){const d=img.getContext('2d').getImageData(0,0,img.width,img.height).data;let k=3;while(k<d.length&&!d[k])k+=4;tops.set(img,Math.floor(k/4/img.width))}
  return tops.get(img);
}
export const coat=(s,old)=>{
  const {leaf,bloom,bush,bark}=kinds[s],wilt=l=>l&&(old?l.map((c,i)=>mix(c,['#2b2622','#4e463a','#776b55','#a0927a'][i],.62)):l);
  return {leaf:wilt(leaf),bloom:wilt(bloom),bush:wilt(bush),bark:bark||BARK};
};
// Old = few years left, whether they passed or were taken.
export const stageOf=c=>lifeLeft(c)<=Math.min(2,c.genome.lifespan/4)?3:c.age<1?0:c.age<2?1:2;
export const stageNames=['sprout','young','grown','old'];
export const STUMP=['#33251f','#5a4233','#7d6047','#c9ab80'];
// ---------- hybrids ----------
// Three ways to show that a tree has an ability of another kind. Color is always the group, size is always age.
export const hybridLooks=['Mixed cluster','Graft','Rule badges'];
export let hybrid=0;export const setHybrid=i=>{hybrid=i};
// The crown of one kind on the trunk and low branches of another, held by gold tape.
function graft(b,rnd,low,high,z,old){
  const crown=brush(rnd),cut=Math.round(5*z),up=Math.round(7*z),at=(x,y)=>crown.p[(y+FY)*SW+x+FX];
  draw[low](b,z*.74,coat(low,old),rnd);draw[high](crown,z*.82,coat(high,old),rnd);
  for(let y=-FY+up+1;y<-cut;y++)for(let x=2-FX;x<SW-FX-2;x++){if(at(x,y))b.put(x,y-up,at(x,y));else if([[1,0],[-1,0],[0,-1]].some(([a,d])=>at(x+a,y+d)&&y+d<-cut)&&b.p[(y-up+FY)*SW+x+FX])b.put(x,y-up,OUT)}
  const wide=Math.max(1,Math.round(2.4*z));for(let x=-wide;x<=wide;x++){b.put(x,-cut-up+1,'#ffd23e');b.put(x,-cut-up+2,'#b87412')}
}
export function clusterOf(c){
  if(c.dead)return [[-9,1],[8,3],[1,-5]].map(([x,y],k)=>({x,y,k,what:{stump:true,leaves:litter(c),k},img:sprite(['stump',c.s,c.gift,k].join(),(b,rnd)=>{stump(b,1,STUMP);fallen(b,rnd,litter(c))})}));
  const st=stageOf(c),all=stands[c.s],n=[Math.min(2,all.length-1),Math.ceil(all.length*.6),all.length,all.length][st],size=[.42,.7,1,.95][st],old=st===3;
  const graftOn=hybrid===1&&c.gift!==null;
  const list=all.slice(0,n).map(([x,y,k],i)=>{
    if(graftOn){const z=Math.max(.4,k*size);return {x,y,k:i,what:{s:c.s,low:c.gift,k:z,old},img:sprite(['graft',c.s,c.gift,st,i].join(),(b,rnd)=>graft(b,rnd,c.gift,c.s,z,old))}}
    const z=Math.max(.36,k*size),dry=old&&i%2===0;
    return {x,y,k:i,what:{s:c.s,k:z,old,dry},img:sprite([c.s,st,i].join(),(b,rnd)=>(dry?bare:draw[c.s])(b,z,coat(c.s,old),rnd))};
  });
  // Mixed cluster: one tree of the kind that gave the second ability stands in front, in its own colors.
  if(hybrid===0&&c.gift!==null){const z=Math.max(.36,.74*size);list.push({x:12,y:8,k:list.length,what:{s:c.gift,k:z,old},img:sprite(['guest',c.gift,st].join(),(b,rnd)=>draw[c.gift](b,z,coat(c.gift,old),rnd))})}
  return list.sort((a,b)=>a.y-b.y);
}
