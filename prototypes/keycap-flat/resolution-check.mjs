import assert from 'node:assert/strict';
import {resolve,scenarios} from './src/resolution.mjs';
assert.deepEqual(scenarios.map(s=>s.total),[20,45,75,30,60,150,1000]);
for(const s of scenarios){
  assert.equal(s.steps[0].kind,'snap');
  assert.equal(s.steps.filter(e=>e.kind==='collect').length,1);
  assert.equal(s.steps.at(-1).amount,s.total);
  for(const e of s.steps)assert.ok(e.ms>0);
}
assert.deepEqual(scenarios[2].steps.find(e=>e.kind==='return').links.map(l=>l.value),[20,30]);
assert.equal(scenarios[3].steps.at(-1).cells[15],'blight');
assert.equal(scenarios[4].steps.at(-1).cells[15],undefined);
const five=scenarios[6].steps.filter(e=>e.kind==='boost');
assert.deepEqual(five.map(e=>e.type),['Rose','Sky','Violet','Mint','Amber']);
assert.deepEqual(five.map(e=>e.factor*e.values[e.id]),[45,40,75,90,1000]);
console.log('Seven resolution examples OK');
// Three switches in one return chain. The two leaf values multiply before
// merging, then the relay applies its own multiplier to their sum.
const chain=resolve({...scenarios[2],waves:[
  [{id:14,boost:20}],
  [{id:7,by:14,boost:20},{id:10,by:14,boost:20}]
]});
const boosts=chain.steps.filter(e=>e.kind==='boost');
assert.deepEqual(boosts.map(e=>e.ms),[560,420,420]);
assert.deepEqual(boosts.map(e=>e.repeat),[false,true,true]);
assert.deepEqual(boosts.map(e=>e.values[e.id]*e.factor),[30,45,112.5]);
assert.equal(chain.total,112.5);
console.log('Three multipliers in 1400 ms OK');
