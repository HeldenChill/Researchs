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
export function tile(g,i,lv,x0,y0){
  const [base,dark,light,line]=LAND[lv],rnd=random(i*97+lv*13+5),odd=(i%N+Math.floor(i/N))%2,flat=odd?mix(base,dark,.35):base;
  for(let r=0;r<31;r++){
    const [a,b]=span(r);g.fillStyle=flat;g.fillRect(x0+a,y0+r,b-a,1);
    if(r>=15){g.fillStyle=line;g.fillRect(x0+a,y0+r,2,1);g.fillRect(x0+b-2,y0+r,2,1)}
    else{g.fillStyle=mix(flat,light,.45);g.fillRect(x0+a,y0+r,2,1);g.fillRect(x0+b-2,y0+r,2,1)}
  }
  const spot=()=>{const r=3+Math.floor(rnd()*25),[a,b]=span(r);return[x0+a+4+Math.floor(rnd()*Math.max(1,b-a-10)),y0+r]};
  const px=(c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  if(lv===0){ // cracks and pebbles
    for(let n=0;n<4;n++){let [x,y]=spot();for(let k=0;k<5;k++){const r=y-y0;if(r<2||r>28)break;const [a,b]=span(r);if(x<x0+a+3||x>x0+b-5)break;px(dark,x,y,2);x+=rnd()<.5?2:-2;y+=rnd()<.6?1:0}}
    for(let n=0;n<5;n++){const [x,y]=spot();px(light,x,y,2);px(line,x,y+1,2)}
  }else if(lv===1){for(let n=0;n<9;n++){const [x,y]=spot();px(n%3?dark:light,x,y,n%2?2:3)}}
  else{ // thick grass
    for(let n=0;n<12;n++){const [x,y]=spot();px(light,x,y-1,1,2);px(light,x+2,y-1,1,2);px(dark,x,y+1,3)}
    if(lv<3)for(let n=0;n<2;n++){const [x,y]=spot();px('#c8c06a',x,y)}
    for(let n=0;n<4*(lv-2);n++){const [x,y]=spot();px('#7fd2ff',x-1,y,3);px('#7fd2ff',x,y-1,1,3);px('#e4f4ff',x,y)} // small blue flowers
  }
}
// The slab's two front sides: a grass edge, then layers of earth and stone.
export function earth(lv,run,right,y,hang){ // colour of a cut through the soil, y below the grass
  const [base,dark]=LAND[lv],d=y+Math.round(Math.sin(run*.11+(right?9:0))*1.4),seam=d===11||d===19||d>30&&d%8===3;
  const c=y<=hang?(y===hang?dark:base):seam?'#2a2323':d<11?'#6a5344':d<19?'#544741':'#413b3d';
  return y<=hang?c:mix(c,right?'#0c0f16':'#c9a98c',right?.42:.06+(((run>>2)*7+d*3)%11===0?.16:0));
}
// The two sides of a raised tile: h deep, and the foot keeps the shape of the cell.
export const DEEP=100,walls=LAND.map((_,lv)=>{const c=canvas(W,DEEP),g=c.getContext('2d'),rnd=random(lv+5);for(let x=0;x<W;x++){const hang=2+Math.floor(rnd()*3);for(let y=0;y<DEEP;y++){g.fillStyle=earth(lv,x,x>=32,y+1,hang);g.fillRect(x,y,1,1)}}return c});
export const wall=(g,lv,x,y,h)=>{for(let k=0;k<16;k++)for(const a of [2*k,W-2-2*k])g.drawImage(walls[lv],a,0,2,h,x+a,y+16+k,2,h)};
export function sides(g,i,lv,x0,y0){
  const cx=i%N,cy=Math.floor(i/N),rnd=random(i*31+3);
  const face=(x,right)=>{
    const low=15+Math.floor((right?W-1-x:x)/2),hang=2+Math.floor(rnd()*3),run=right?cy*32+x:cx*32+x;
    for(let y=1;y<=CLIFF;y++){g.fillStyle=earth(lv,run,right,y,hang);g.fillRect(x0+x,y0+low+y,1,1)}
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
