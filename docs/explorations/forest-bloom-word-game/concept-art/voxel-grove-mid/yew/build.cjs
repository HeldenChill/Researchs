// Forest Bloom • single Yew silhouette study. Coordinates are Y-up, 16 units per cell.
const fs=require('node:fs'), assert=require('node:assert/strict'), glb=require('./mesh.js');
process.chdir(__dirname);
const palette=['945332','0C4B45','177B5C','49B67D','FF634C'];
const cells=new Map();
function add(x,y,z,c,part) {
  if(part!=='Trunk')y+=2;
  const key=[x,y,z].join();
  assert(!cells.has(key),key);
  cells.set(key,[x,y,z,palette[c],part]);
}
// Each mask gives the horizontal half-width from the midline to the edge.
// Mirror the hand-drawn rows around the trunk, so all four sides read in play.
function layer(y,halfWidths,tint,part){
  for(let z=1-halfWidths.length;z<halfWidths.length;z++){
    const end=halfWidths[Math.abs(z)];
    for(let x=-end;x<=end;x++)add(x,y,z,tint,part);
  }
}
layer(0,[2,1,0],0,'Trunk');
layer(1,[1,1],0,'Trunk');
layer(2,[1,0],0,'Trunk');
layer(3,[1,0],0,'Trunk');
layer(4,[1,0],0,'Trunk');
layer(5,[1,0],0,'Trunk');
const whorls=[
  ['Lower boughs',4,[[[6,5,4,4,3,1,0],1],[[5,4,3,3,1,0],2],[[3,3,2,1],2],[[2,1,0],2],[[1,0],1]]],
  ['Middle boughs',9,[[[4,4,3,2,1],1],[[3,3,2,1],2],[[2,1,0],2],[[1,0],2]]],
  ['Crown',13,[[[3,2,1,0],2],[[2,2,1],3],[[1,1],3],[[1,0],3],[[0],3]]]
];
for(const [name,start,rows] of whorls)rows.forEach(([mask,c],i)=>layer(start+i,mask,c,name));
// Exposed arils are a separate material and mesh for future inherited variants.
for(const [x,y,z] of [[-2,5,4],[-1,5,5],[3,5,4],[5,5,1],[-5,5,-1],[1,5,-5],
  [2,10,3],[3,11,1],[-3,10,2],[0,10,-4],[1,15,2],[-1,15,-2]]){
  add(x,y,z,4,'Arils');
}
const blocks=[...cells.values()];
const seen=new Set(['0,0,0']);
for(const p of seen){
 const [x,y,z]=p.split(',').map(Number);
 for(const [u,v,w] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){
   const q=[x+u,y+v,z+w].join();
   if(cells.has(q))seen.add(q);
 }
}
const radius=Math.max(...blocks.map(([x,,z])=>Math.hypot(Math.abs(x)+.5,Math.abs(z)+.5)/16));
console.log(blocks.length,'voxels,',seen.size,'connected, rotation radius',radius);
assert.equal(seen.size,cells.size);
assert(blocks.length>=200&&blocks.length<=500&&radius<.5);
fs.writeFileSync('Yew.glb',glb(blocks,'Ember Tide Yew'));
fs.writeFileSync('yew.json',JSON.stringify(blocks));
