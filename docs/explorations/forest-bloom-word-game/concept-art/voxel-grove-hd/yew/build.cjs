const fs=require('node:fs'),blocks=require('./yew.js'),glb=require('./mesh.js');
process.chdir(__dirname);
console.log('Voxels',blocks.length,'height',Math.max(...blocks.map(b=>b[1]))+1,'radius',Math.max(...blocks.map(b=>Math.hypot(Math.abs(b[0])+.5,Math.abs(b[2])+.5)))*.025);
fs.writeFileSync('Yew.glb',glb(blocks,'Yew'));
fs.writeFileSync('yew.json',JSON.stringify(blocks));
