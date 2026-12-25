// The ground of the pixel board: tiles, the cut through the soil, and the frame of a cell.
import {canvas,random,mix} from './pixel-trees.js';

export const N=6,W=64,H=32,CLIFF=26; // cells in a row, tile, side of the slab
export const LAND=[ // base, darker, lighter, line: dry, good, rich, then richer and bluer, blue is the color of soil in the scores
  ['#7c6d58','#665845','#94846b','#4a3f33'],['#56664e','#46553f','#6a7b5e','#333f30'],['#35523f','#294333','#4a6b4e','#1e3127'],['#2d4f43','#223f36','#436b5a','#193029'],
  ['#284b49','#1d3a3a','#3f6a66','#152d2d'],['#244650','#193640','#3c6572','#122931'],['#223f58','#172f45','#3b5f7e','#102433']];
// Shade of a cell: soil 0, 1, 2, 4, 8, 16, 32 and more.
export const shade=soil=>soil<1?0:Math.min(6,Math.floor(Math.log2(soil))+1);
export const left=i=>(i%N-Math.floor(i/N))*W/2,top=i=>(i%N+Math.floor(i/N))*H/2; // corner of the tile's box, from the back tile
export const span=r=>r<16?[30-2*r,34+2*r]:[2*(r-15),W-2*(r-15)]; // 31 rows that fit together without a gap
// own = a ground in place of the dirt: land, area and marks, see ground-art.js. turn = quarter turns of the board, its shapes turn with it.
export function tile(g,i,lv,x0,y0,own,turn=0){
  const [base,dark,light,line]=own?own.land:LAND[lv],rnd=random(i*97+lv*13+5),odd=(i%N+Math.floor(i/N))%2,flat=odd?mix(base,dark,.35):base;
  for(let r=0;r<31;r++){
    const [a,b]=span(r);g.fillStyle=flat;g.fillRect(x0+a,y0+r,b-a,1);
    if(r>=15){g.fillStyle=line;g.fillRect(x0+a,y0+r,2,1);g.fillRect(x0+b-2,y0+r,2,1)}
    else{g.fillStyle=mix(flat,light,.45);g.fillRect(x0+a,y0+r,2,1);g.fillRect(x0+b-2,y0+r,2,1)}
  }
  const at=(u,v)=>{for(let k=0;k<turn;k++)[u,v]=[31-v,u];return[x0+31+u-v,y0+(u+v>>1)]}; // u to the right front, v to the left front, 0 to 31
  const spot=()=>{const r=3+Math.floor(rnd()*25),[a,b]=span(r),x=a+4+Math.floor(rnd()*Math.max(1,b-a-10)),k=x-31>>1;return turn?at(r+k,r-k):[x0+x,y0+r]};
  const px=(c,x,y,w=1,h=1)=>{
    g.fillStyle=c;if(!own)return g.fillRect(x,y,w,h);
    for(let r=Math.max(1,y-y0);r<Math.min(30,y-y0+h);r++){const [a,b]=span(r),from=Math.max(x,x0+a+2),to=Math.min(x+w,x0+b-2);if(to>from)g.fillRect(from,y0+r,to-from,1)} // a ground's marks stay inside its rim
  };
  const cracks=(many,c=dark)=>{for(let n=0;n<many;n++){let [x,y]=spot();for(let k=0;k<5;k++){const r=y-y0;if(r<2||r>28)break;const [a,b]=span(r);if(x<x0+a+3||x>x0+b-5)break;px(c,x,y,2);x+=rnd()<.5?2:-2;y+=rnd()<.6?1:0}}};
  const pebbles=many=>{for(let n=0;n<many;n++){const [x,y]=spot();px(light,x,y,2);px(line,x,y+1,2)}},tufts=many=>{for(let n=0;n<many;n++){const [x,y]=spot();px(n%3?dark:light,x,y,n%2?2:3)}};
  if(own){
    const sprouts=(many,c)=>{for(let n=0;n<many;n++){const [x,y]=spot();px(c,x,y,1,2);px(c,x+2,y,1,2)}};
    if(own.area)for(let u=1;u<31;u++)for(let v=1;v<31;v++){const c=own.area(u,v,Math.max(Math.abs(u-15.5),Math.abs(v-15.5)));if(c)px(odd?mix(c,'#000000',.06):c,...at(u,v),2)}
    own.marks?.({px,spot,at,cracks,pebbles,tufts,sprouts,light,dark});
    for(let n=0;n<2*lv;n++){const [x,y]=spot();px('#7fb4d0',x-1,y,3);px('#7fb4d0',x,y-1,1,3)} // its soil
  }else if(lv===0){cracks(4);pebbles(5)}
  else if(lv===1)tufts(9);
  else{ // thick grass
    for(let n=0;n<12;n++){const [x,y]=spot();px(light,x,y-1,1,2);px(light,x+2,y-1,1,2);px(dark,x,y+1,3)}
    if(lv<3)for(let n=0;n<2;n++){const [x,y]=spot();px('#c8c06a',x,y)}
    for(let n=0;n<4*(lv-2);n++){const [x,y]=spot();px('#7fd2ff',x-1,y,3);px('#7fd2ff',x,y-1,1,3);px('#e4f4ff',x,y)} // small blue flowers
  }
}
// The slab's two front sides: a grass edge, then layers of earth and stone.
export function earth(lv,run,right,y,hang,own){ // colour of a cut through the soil, y below the grass
  const [base,dark]=own?own.land:LAND[lv],[high,middle,low,line]=own?own.cut:['#6a5344','#544741','#413b3d','#2a2323'],d=y+Math.round(Math.sin(run*.11+(right?9:0))*1.4),seam=d===11||d===19||d>30&&d%8===3;
  const c=y<=hang?(y===hang?dark:base):own?.wall?.(run&31,y,d)||(seam?line:d<11?high:d<19?middle:low);
  return y<=hang?c:mix(c,right?'#0c0f16':'#c9a98c',right?.42:.06+(((run>>2)*7+d*3)%11===0?.16:0));
}
// The two sides of a raised tile: h deep, and the foot keeps the shape of the cell.
export const DEEP=100,pile=(lv,own)=>{const c=canvas(W,DEEP),g=c.getContext('2d'),rnd=random(lv+5);for(let x=0;x<W;x++){const hang=2+Math.floor(rnd()*3);for(let y=0;y<DEEP;y++){g.fillStyle=earth(lv,x,x>=32,y+1,hang,own);g.fillRect(x,y,1,1)}}return c},walls=LAND.map((_,lv)=>pile(lv));
export const wall=(g,img,x,y,h)=>{for(let k=0;k<16;k++)for(const a of [2*k,W-2-2*k])g.drawImage(img,a,0,2,h,x+a,y+16+k,2,h)};
export function sides(g,i,lv,x0,y0,own){
  const cx=i%N,cy=Math.floor(i/N),rnd=random(i*31+3);
  const face=(x,right)=>{
    const low=15+Math.floor((right?W-1-x:x)/2),hang=2+Math.floor(rnd()*3),run=right?cy*32+x:cx*32+x;
    for(let y=1;y<=CLIFF;y++){g.fillStyle=earth(lv,run,right,y,hang,own);g.fillRect(x0+x,y0+low+y,1,1)}
  };
  if(cy===N-1)for(let x=0;x<32;x++)face(x,false);
  if(cx===N-1)for(let x=32;x<W;x++)face(x,true);
}
export function edge(g,x0,y0,color,fill){
  for(let r=1;r<30;r++){
    const [a,b]=span(r);
    if(fill){g.fillStyle=fill;g.fillRect(x0+a+2,y0+r,b-a-4,1)}
    if(color){g.fillStyle=color;g.fillRect(x0+a+2,y0+r,2,1);g.fillRect(x0+b-4,y0+r,2,1)}
  }
}
