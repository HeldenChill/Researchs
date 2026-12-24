// The trees of the pixel board. All sprites are drawn here, none are copied.
// One cell holds a small cluster: the fuller the cluster, the older the tree.
import {LIFE} from './scoring.js';
import {origins,mixed} from './genes.js';

export const OUT='#0c1216',ROOT='#8a5a34';
export const random=seed=>()=>(seed=(seed*16807+11)%2147483647)/2147483647;
export const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
export const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});

// leaf: dark to light. Green = broadleaf, dark blue-green = conifer, pink = flowering.
const BARK=['#33211d','#5f4232','#86634a'],PALE=['#6f6b66','#c9c2b1','#f1ead8'];
export const kinds=[
  {name:'Oak',leaf:['#1b3423','#2a5430','#417a3a','#69a04b']},
  {name:'Birch',leaf:['#475c22','#6f8f30','#a0bd47','#d3e07a'],bark:PALE},
  {name:'Aspen',leaf:['#2f5a2a','#4a8536','#74ad4a','#abd16e'],bark:PALE},
  {name:'Linden',leaf:['#28503a','#3c7a4a','#5fa45c','#93c97a'],bloom:['#a5506f','#d77f95','#f2b3bb','#fde0dc']},
  {name:'Rowan',leaf:['#6d2a46','#a54762','#d9737f','#f3a99f'],bloom:['#8e1f2c','#e23b35','#ff7a5c','#ffb08a']},
  {name:'Willow',leaf:['#35563d','#507f4e','#80a860','#b6cd84']},
  {name:'Fig',leaf:['#17402f','#236a3c','#3a9349','#70bd5c']},
  {name:'Yew',leaf:['#0f2833','#184149','#285f62','#468a82']},
  {name:'Alder',leaf:['#254a2a','#3a7236','#589a45','#8bc05e']},
  {name:'Elder',leaf:['#8a4c69','#c47d93','#eeb5bb','#fff0e6'],bloom:['#8a4c69','#c47d93','#eeb5bb','#fff0e6'],bush:['#28503a','#3c7a4a','#5fa45c','#93c97a']},
  {name:'Hawthorn',leaf:['#12333f','#1d505a','#31756f','#5ba392']}
];
// Where the trees of a full cell stand: across, down, size. The first ones are planted first.
const stands=[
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
  [[-8,2,1],[11,3,.95],[3,-6,.8]]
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
  ({clump,trunk},k,c)=>{const top=c.bloom||c.leaf;trunk(6*k,k>.7?3:2,c.bark);clump(0,-9*k,8*k,5.5*k,c.leaf);clump(0,-14*k,6.8*k,5.5*k,top);clump(0,-19*k,4.2*k,5*k,top);clump(0,-23*k,1.6*k,3*k,top)},
  ({clump,trunk,put},k,c,rnd)=>{trunk(8*k,k>.7?3:2,c.bark);clump(0,-14*k,8*k,7.5*k,c.leaf);const red=c.bloom||c.leaf;for(const [x,y] of [[-5,-10],[0,-8],[5,-11],[-2,-14],[3,-15],[-5,-16]]){put(x*k,y*k,red[1]);if(k>.6){put(x*k+1,y*k,red[1]);put(x*k,y*k+1,red[0]);put(x*k+1,y*k+1,red[0]);put(x*k,y*k,red[2])}}},
  ({clump,trunk,put},k,c,rnd)=>{trunk(12*k,k>.7?3:2,c.bark);
    for(let x=Math.ceil(-10*k);x<=10*k;x++){const long=(x%3===0?16:x%3===1||x%3===-2?12:8)*k*(1-.012*x*x/k/k);if(x%4===3||x%4===-1)continue;for(let y=0;y<long;y++)put(x,-15*k+y,c.leaf[y>long-3?0:x<-4*k?2:x%2?1:y<4?2:1])}
    clump(0,-18*k,10.5*k,5.5*k,c.leaf)},
  ({clump,trunk,put},k,c)=>{trunk(13*k,k>.7?3:2,c.bark);if(k>.7)for(const s of [-1,1])for(let y=0;y<9;y++){put(s*(6-y*.55),-y,c.bark[s<0?2:0]);put(s*(10-y*.35),-y,c.bark[1])}
    clump(0,-12*k,15*k,4.2*k,c.leaf);clump(-1,-19*k,10*k,4*k,c.leaf);clump(0,-24.5*k,5*k,2.8*k,c.leaf)},
  ({skirt,trunk},k,c)=>{trunk(4*k,2,c.bark);skirt(-12*k,9*k,8*k,c.leaf);skirt(-20*k,9*k,6*k,c.leaf);skirt(-27*k,8.5*k,4*k,c.leaf)},
  ({clump,trunk},k,c)=>{trunk(6*k,k>.7?3:2,c.bark);clump(0,-8*k,7*k,4.4*k,c.leaf);clump(0,-14.5*k,5.4*k,4.2*k,c.leaf);clump(0,-20.5*k,3.6*k,3.8*k,c.leaf)},
  ({clump,put},k,c,rnd)=>{const g=c.bush||c.leaf,f=c.bloom||c.leaf;clump(0,-5*k,9*k,5.5*k,g);for(const [x,y] of [[-5,-7],[4,-8],[0,-4],[7,-4],[-1,-11]])clump(x*k,y*k,3*k,2*k,f)},
  ({clump,trunk,put},k,c)=>{trunk(8*k,k>.7?3:2,c.bark);if(k>.7){put(-3,-7,c.bark[1]);put(-4,-8,c.bark[1]);put(3,-6,c.bark[0]);put(4,-7,c.bark[0])}clump(4*k,-11*k,8*k,4*k,c.leaf);clump(-5*k,-12*k,7.5*k,4*k,c.leaf);clump(0,-15*k,8*k,4*k,c.leaf)}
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
// s gives the shape, m the color, so a child shows both parents.
export const coat=(s,m,old)=>{
  const {leaf,bloom,bush}=kinds[m],wilt=l=>l&&(old?l.map((c,i)=>mix(c,['#2b2622','#4e463a','#776b55','#a0927a'][i],.62)):l);
  return {leaf:wilt(leaf),bloom:wilt(bloom),bush:wilt(m===9?bush:s===9&&!bloom?leaf:null),bark:kinds[s].bark||BARK};
};
export const stageOf=age=>age<1?0:age<2?1:age<LIFE-2?2:3;
export const stageNames=['sprout','young','grown','old'];
export const STUMPS=[['#33251f','#5a4233','#7d6047','#c9ab80'],['#2b1236','#54215f','#8a3a94','#cf74cf']]; // plain, blighted
// ---------- hybrids ----------
// Three ways to show a mixed rule. Color is always the family, size is always age.
export const hybridLooks=['Mixed cluster','Graft','Rule badges'];
export let hybrid=0;export const setHybrid=i=>{hybrid=i};
// Fixed places in the cell: each tree is of the kind that gave this part of the rule.
const PLACES=[['whom',1,-10,.72],['when',-16,-2,.74],['where',16,-2,.74],['does',0,8,1]];
export const placesOf=c=>PLACES.map(([part,x,y,k])=>({part,s:origins(c)[part],x,y,k}));
// A part neither parent had: a white spark on its tree.
const glint=b=>{const k=b.p.findIndex(Boolean),x=k%SW-FX+3,y=Math.floor(k/SW)-FY+2;for(const [a,d] of [[0,0],[1,0],[-1,0],[2,0],[-2,0],[0,1],[0,-1],[0,2],[0,-2]])b.put(x+a,y+d,'#ffffff')};
// The crown of one kind on the trunk and low branches of another, held by gold tape.
function graft(b,rnd,low,high,m,z,old){
  const crown=brush(rnd),cut=Math.round(5*z),up=Math.round(7*z),at=(x,y)=>crown.p[(y+FY)*SW+x+FX];
  draw[low](b,z*.74,coat(low,m,old),rnd);draw[high](crown,z*.82,coat(high,m,old),rnd);
  for(let y=-FY+up+1;y<-cut;y++)for(let x=2-FX;x<SW-FX-2;x++){if(at(x,y))b.put(x,y-up,at(x,y));else if([[1,0],[-1,0],[0,-1]].some(([a,d])=>at(x+a,y+d)&&y+d<-cut)&&b.p[(y-up+FY)*SW+x+FX])b.put(x,y-up,OUT)}
  const wide=Math.max(1,Math.round(2.4*z));for(let x=-wide;x<=wide;x++){b.put(x,-cut-up+1,'#ffd23e');b.put(x,-cut-up+2,'#b87412')}
}
function hybridOf(c,st){
  const size=[.42,.7,1,.95][st],old=st===3,o=origins(c),fresh=c.g.fresh;
  // what = the same tree in words, for the 3D board.
  if(hybrid===0)return placesOf(c).map(({part,s,x,y,k},i)=>({x,y,k:i,what:{s,m:c.m,k:Math.max(.36,k*size),old,glint:fresh===part||fresh==='tags'&&part==='does'},img:sprite(['h',s,c.m,st,part,fresh===part||fresh==='tags'&&part==='does'].join(),(b,rnd)=>{draw[s](b,Math.max(.36,k*size),coat(s,c.m,old),rnd);if(fresh===part||fresh==='tags'&&part==='does')glint(b)})}));
  const all=stands[c.s],n=[Math.min(2,all.length-1),Math.ceil(all.length*.6),all.length,all.length][st],low=o.when;
  return all.slice(0,n).map(([x,y,k],i)=>({x,y,k:i,what:{s:c.s,low,m:c.m,k:Math.max(.4,k*size),old,glint:!!fresh&&!i},img:sprite(['g',c.s,low,c.m,st,i,!!fresh].join(),(b,rnd)=>{graft(b,rnd,low,c.s,c.m,Math.max(.4,k*size),old);if(fresh&&!i)glint(b)})}));
}
export function clusterOf(c){
  if(hybrid<2&&!c.dead&&mixed(c)&&(hybrid===0||c.g.when!==c.s))return hybridOf(c,stageOf(c.age)).sort((a,b)=>a.y-b.y);
  if(c.dead)return [[-9,1],[8,3],[1,-5]].map(([x,y],k)=>({x,y,k,what:{stump:true,blight:!!c.blight},img:sprite(c.blight?'blight':'stump',b=>stump(b,1,c.blight?STUMPS[1]:STUMPS[0]))}));
  const st=stageOf(c.age),all=stands[c.s],n=[Math.min(2,all.length-1),Math.ceil(all.length*.6),all.length,all.length][st],size=[.42,.7,1,.95][st];
  return all.slice(0,n).map(([x,y,k],i)=>{
    const z=Math.max(.36,k*size),dry=st===3&&i%2===0;
    return {x,y,k:i,what:{s:c.s,m:c.m,k:z,old:st===3,dry},img:sprite([c.s,c.m,st,i].join(),(b,rnd)=>(dry?bare:draw[c.s])(b,z,coat(c.s,c.m,st===3),rnd))};
  }).sort((a,b)=>a.y-b.y);
}
