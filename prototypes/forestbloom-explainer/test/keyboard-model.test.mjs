import test from 'node:test';
import assert from 'node:assert/strict';
import {ROWS,cellOf,neighbours,TREES,SOIL,chainSchedule,springHeight,inspect} from '../src/keyboard-model.mjs';

test('layout 3x10',()=>{assert.equal(ROWS.length,3);for(const r of ROWS)assert.equal(r.length,10);});
test('cellOf',()=>{
 assert.deepEqual(cellOf('KeyQ'),{row:0,col:0});
 assert.deepEqual(cellOf('Slash'),{row:2,col:9});
 assert.equal(cellOf('Space'),null);
});
test('neighbours staggered',()=>{
 assert.deepEqual(neighbours('KeyS').sort(),['KeyA','KeyD','KeyE','KeyW','KeyX','KeyZ'].sort());
 assert.deepEqual(neighbours('KeyQ').sort(),['KeyA','KeyW']);
});
test('chain visits each tree once',()=>{
 const s=chainSchedule('KeyS');
 assert.ok(s.length>=5);
 assert.deepEqual(s[0],{code:'KeyS',beat:0,from:null});
 const seen=new Set();
 for(const e of s){
  assert.ok(!seen.has(e.code));assert.ok(e.code in TREES);
  if(e.from!==null)assert.ok(seen.has(e.from));
  seen.add(e.code);
 }
 for(let i=1;i<s.length;i++)assert.ok(s[i].beat>=s[i-1].beat);
});
test('spring clamps',()=>{
 assert.equal(springHeight(.6,.9,0,0),0);
 assert.equal(springHeight(.6,.2,.1,10),.6);
 assert.ok(Math.abs(springHeight(.6,.4,.05,2)-.3)<1e-9);
});
test('empty key inspect',()=>{
 const empty=ROWS.flat().find(c=>!(c in TREES));
 const r=inspect(empty);
 assert.equal(r.tree,null);assert.ok(r.soil);
 assert.equal(inspect('Space'),null);
 assert.equal(inspect('Semicolon').label,';');
 for(const c of ROWS.flat())assert.ok(SOIL[c]);
});
