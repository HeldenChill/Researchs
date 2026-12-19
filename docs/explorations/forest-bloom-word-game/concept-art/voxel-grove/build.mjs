import {mkdirSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {REACTION_PRESETS} from '../../../../../prototypes/forestbloom-sim/src/presets.js';
import grove from './trees.js';
import glb from './mesh.js';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const {build,species,stages}=grove;
assert.deepEqual(species.map(s=>s.name),REACTION_PRESETS.map(s=>s.name));
const shapes=new Set(),models=[];
mkdirSync('models',{recursive:true});
for(const [i,s] of species.entries())for(const [j,t] of species.entries()){
  const name=s.name+(i===j?'':' x '+t.name);
  const blocks=build(i,j);
  assert.equal(s.base.length,12);assert.equal(t.crown.length,8);
  for(const n of stages){
    const v=build(i,j,n);
    assert.equal(v.length,n);
    const points=new Set();
    for(const [x,y,z,col] of v){
      assert.match(col,/^[A-F0-9]{6}$/);
      assert.ok([x,y,z].every(Number.isInteger)&&y>=0);
      assert.ok(Math.hypot(Math.abs(x)+.5,Math.abs(z)+.5)*.12<=.5);
      assert.ok(!points.has([x,y,z].join()));
      assert.ok(!points.size || [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].some(([u,v,w])=>points.has([x+u,y+v,z+w].join())),name+' at '+[x,y,z]);
      points.add([x,y,z].join());
    }
    if(n===20) shapes.add([...points].sort().join('|'));
    const bytes=glb(v,name);
    assert.equal(new DataView(bytes.buffer).getUint32(8,true),bytes.length);
  }
  if(i===j || (i===7&&j===4)||(i===5&&j===9)||(i===6&&j===2)){
    models.push({name,blocks});
    writeFileSync('models/'+name.replaceAll(' ','-')+'.glb',glb(blocks,name));
  }
}
console.log(species.length,'originals,',shapes.size,'full shapes,',species.length**2*stages.length,'stages checked');
assert.equal(shapes.size,121);
models.sort((a,b)=>Number(a.name.includes(' x '))-Number(b.name.includes(' x ')));
writeFileSync('studio.json',JSON.stringify(models));
