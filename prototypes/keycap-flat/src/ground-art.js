// A ground is a whole cell: level with the dirt around it, its own material all the way down, seen where the board ends. Drawn with the brush of the
// plain dirt: one flat color, a few marks, three soft layers in the cut that run on from cell to cell. The sign lies at the front corner, in a full
// forest only that corner is not hidden by trees.
import {OUT} from './pixel-trees.js';
import {tile,sides,walls,pile} from './land.js';
import {GROUNDS} from './grounds.js';

// The sign with a dark line around it, cx, cy = its middle.
export function sign(g,key,cx,cy){
  const {rows,color,dark,more}=GROUNDS[key],ink={a:color,b:dark,...more},on=(x,y)=>rows[y]?.[x]&&rows[y][x]!=='.';
  for(let y=-1;y<=9;y++)for(let x=-1;x<=9;x++){
    const v=on(x,y)?ink[rows[y][x]]:[-1,0,1].some(q=>[-1,0,1].some(w=>on(x+q,y+w)))?OUT:null;
    if(v){g.fillStyle=v;g.fillRect(cx-4+x,cy-4+y,1,1)}
  }
}
const LEAF='#6d8253',CONE='#4d736c',BLOOM='#9a6e76',FIRST='#7d868b'; // the four groups, as dull as the dirt
const round=(x,y,a,b)=>Math.hypot(x-a,y-b);
// cut = three layers and the seam between them. marks = a few strokes. Only special ground has more:
// area(u, v, m) = a shape on top, m = steps from the middle. wall(x, y, d) = a shape in the cut, d = y along the wavy layers. Both give a color or nothing.
const DRAWN={
  loam:{cut:['#574434','#483930','#3a2f2a','#261e1b'],marks:({cracks,pebbles,sprouts})=>{cracks(2);pebbles(3);sprouts(4,'#7d9458')}},
  sand:{cut:['#8f7c59','#7a694c','#655841','#4a3f30'],marks:({px,spot,light,dark})=>{for(let n=0;n<6;n++){const [x,y]=spot();px(light,x,y,5);px(dark,x+1,y+1,5)}}},
  meadow:{cut:['#6b5a44','#554838','#423a32','#2b2622'],marks:({tufts,px,spot})=>{tufts(8);for(let n=0;n<5;n++)px('#cf9aa6',...spot(),2)}},
  ash:{cut:['#5e5e60','#4e4e51','#3f3f43','#2a2a2e'],marks:({pebbles})=>pebbles(8)},
  clay:{cut:['#80533f','#6b4535','#55382d','#38241d'],marks:({cracks})=>cracks(8)},
  sunny:{cut:['#8b7a44','#746539','#5c5130','#403822'],marks:({px,spot,light})=>{for(let n=0;n<7;n++)px(n%3?light:'#dcc873',...spot(),n%2?2:3)}},
  frost:{cut:['#8199a4','#6b838f','#566c79','#a9bdc5'],
    marks:({px,spot,light})=>{for(let n=0;n<4;n++){const [x,y]=spot();for(let k=0;k<4;k++)px(light,x+2*k,y-k,2)}}},
  memory:{cut:['#6d533e','#6d533e','#6d533e','#6d533e'],
    area:(u,v,m)=>[5,10].includes(Math.floor(m))||m<1?'#6b523b':0,wall:(x,y)=>{const r=round(x,y,15.5,14);return r<7?[3,6].includes(Math.floor(r))?'#594331':'#94775a':x%7===(y>>3)%2*3?'#594331':0}},
  seedbed:{cut:['#4e4034','#41362d','#352c27','#241d1a'],
    area:(u,v)=>v%7===4&&u>3&&u<28?'#3f342a':0,marks:({px,at})=>{for(const v of [8,15,22])for(const u of [7,15,23])px('#8fa85f',...at(u,v),1,2)},
    wall:(x,y)=>{for(const [a,b] of [[8,13],[23,16]]){if(Math.abs(x-a)+Math.abs(y-b)<3)return '#c2a052';if(x===a&&y<b&&y>b-6)return '#8fa85f'}}},
  twin:{cut:['#645a77','#544b65','#443d53','#2f2a3b'],area:(u,v)=>v===15||v===16?'#4d4562':0,
    marks:({px,at})=>{for(const v of [2,18])for(const [a,b] of [[6,7],[23,4]])px('#877d9b',...at(a,v+b),4)},wall:(x,y,d)=>d===13||d===21?'#2f2a3b':0},
  warm:{cut:['#57372e','#482d27','#3a2521','#b0643c'],marks:({cracks,pebbles})=>{pebbles(3);cracks(3,'#c07443')}},
  wild:{cut:[CONE,BLOOM,FIRST,'#33383a'],area:(u,v)=>u<16?v<16?BLOOM:LEAF:v<16?CONE:FIRST},
  burrow:{cut:['#64523f','#514437','#403731','#2a2322'],marks:({tufts})=>tufts(6),
    area:(u,v)=>{const r=Math.min(round(u,v,6,25),round(u,v,25,6));return r<3?'#241c18':r<4.3?'#a1927a':0},wall:(x,y)=>{const r=round(x,y,15.5,15);return r<6?'#1c1614':r<7.3?'#8d7b63':0}},
  echo:{cut:['#45695f','#45695f','#45695f','#45695f'],area:(u,v,m)=>[4,9].includes(Math.floor(m))?'#729a94':0,
    wall:(x,y)=>{const r=round(x,y,15.5,-3),k=Math.floor(r);return [12,19,26].includes(k)?'#6a918a':r<12?'#456964':r<19?'#3a5a56':r<26?'#304b49':'#283f3e'}},
  well:{cut:['#7a7871','#4f7187','#3f5b70','#86a5b2'],area:(u,v,m)=>m<8?'#766e58':m<12?'#55788e':0,marks:({px,at})=>{for(const [u,v] of [[6,15],[17,25],[24,9]])px('#8fb0be',...at(u,v),4)}}
};
// Null for a cell without a ground. land is in grounds.js.
export const drawn=key=>key?DRAWN[key]:null;
for(const key in DRAWN)DRAWN[key].land=GROUNDS[key].land;
// As tile() and sides() in land.js, for a cell with a ground (key) or without one. turn = quarter turns of the board: shapes turn with it, the sign stays upright.
export const cellTile=(g,i,key,level,x0,y0,turn=0)=>{tile(g,i,level,x0,y0,drawn(key),turn);if(key)sign(g,key,x0+32,y0+23)};
export const cellSides=(g,i,key,level,x0,y0)=>sides(g,i,level,x0,y0,drawn(key));
const made={};
export const cellWall=(key,level)=>key?made[key]??=pile(0,DRAWN[key]):walls[level];
