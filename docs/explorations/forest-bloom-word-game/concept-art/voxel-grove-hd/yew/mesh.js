// Build a Y-up glTF mesh with colored vertices, skipping hidden faces.
function treeGLB(blocks,name) {
  const points=[],normals=[],colors=[],indices=[];
  const cells=new Set(blocks.map(b=>b.slice(0,3).join()));
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for (const [x,y,z,h] of blocks) {
    const rgb=h.match(/../g).map(v=>parseInt(v,16)/255).map(s=>s<=.04045?s/12.92:((s+.055)/1.055)**2.4);
    for(let k=0;k<3;k++) for(const d of [-1,1]){
      const test=[x,y,z];test[k]+=d;
      if(cells.has(test.join()))continue;
      const n=[0,0,0];n[k]=d;
      const first=points.length/3;
      for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        const p=[x,y+.5,z];
        p[k]+=.5*d;p[(k+1)%3]+=.5*s*d;p[(k+2)%3]+=.5*t;
        p.forEach((v,i)=>{ const f=Math.fround(v*.025);points.push(f);lo[i]=Math.min(lo[i],f);hi[i]=Math.max(hi[i],f); });
        normals.push(...n);colors.push(...rgb);
      }
      for(const i of [0,1,2,0,2,3]) indices.push(first+i);
    }
  }
  const arrays=[points,normals,colors].map(v=>new Float32Array(v));
  arrays.push(new Uint32Array(indices));
  let size=0;
  const bufferViews=arrays.map((a,i)=>{const v={buffer:0,byteOffset:size,byteLength:a.byteLength,target:i===3?34963:34962};size+=a.byteLength;return v});
  const accessors=arrays.map((a,i)=>({bufferView:i,componentType:i===3?5125:5126,type:i===3?'SCALAR':'VEC3',count:a.length/(i===3?1:3)}));
  Object.assign(accessors[0],{min:lo,max:hi});
  const json={asset:{version:'2.0',generator:'Forest Bloom'},scene:0,scenes:[{nodes:[0]}],nodes:[{name,mesh:0}],
    meshes:[{name,primitives:[{attributes:{POSITION:0,NORMAL:1,COLOR_0:2},indices:3,material:0}]}],
    materials:[{name:'Foliage',pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:1}}],
    buffers:[{byteLength:size}],bufferViews,accessors};
  const str=new TextEncoder().encode(JSON.stringify(json)), j=(str.length+3)&~3;
  const out=new Uint8Array(28+j+size),header=new DataView(out.buffer);
  [0x46546c67,2,out.length,j,0x4e4f534a].forEach((v,i)=>header.setUint32(i*4,v,true));
  out.fill(32,20,20+j);out.set(str,20);header.setUint32(20+j,size,true);header.setUint32(24+j,0x004e4942,true);
  arrays.forEach((a,i)=>out.set(new Uint8Array(a.buffer),28+j+bufferViews[i].byteOffset));
  return out;
}
if(typeof module!=='undefined') module.exports=treeGLB;
