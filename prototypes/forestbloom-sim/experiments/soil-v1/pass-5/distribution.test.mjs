import test from 'node:test';
import assert from 'node:assert/strict';
import { state, at, put, g, CROSS, transfer, convert, deposit } from '../lib.mjs';
import { runSeason } from '../../../src/season.js';
import { ruleToSentence, validateSentence } from '../../../src/vocab.js';

const rule = (reach, ...steps) => ({when: {every:1}, reach, kind:'cells', do:steps});
const send = (distribution, amount=3) => ({...transfer(amount,'out'), distribution});
test('sentences preserve shared distribution and reject invalid modes or per-cell amounts',()=>{
  const sentence=ruleToSentence(rule(CROSS,send('equal')));
  assert.deepEqual(sentence.do,[send('equal')]);
  assert.equal(validateSentence(sentence).ok,true);
  for(const bad of [send('bad'),send('low',{read:'target age'}),{...send('equal'),dir:'in'},
    {...convert(1),distribution:'equal'}]) assert.equal(validateSentence({...sentence,do:[bad]}).ok,false);
});
const around = [[3,2],[2,3],[4,3],[3,4]];
function fixture(mode, stock=6, weights=[0,0,0,0], amount=3, seed=1) {
  const s = state({boardSize:7,soilChargeCaptured:true,distributionSeed:seed});
  put(s,g('Mover', rule(CROSS,send(mode,amount))),3,3);
  at(s,3,3).p=stock;
  around.forEach(([x,y],i)=>{at(s,x,y).p=weights[i];});
  return s;
}
const moved = s => around.map(([x,y])=>s.chainLog.flatMap(e=>e.soil).filter(o=>o.op==='transfer'&&o.cell===x+','+y).reduce((a,o)=>a+o.actual,0));
test('one budget split across empty and occupied neighbors, including scarce stock',()=>{
  for(const [start,share,left] of [[6,.75,3],[1,.25,0],[0,0,0]]) {
    const s=fixture('equal',start);
    put(s,g('Tree',[]),3,4);
    runSeason(s,null);
    assert.deepEqual(moved(s),Array(4).fill(share));
    assert.equal(at(s,3,3).p,left);
  }
});
test('equal split ignores self, normalizes at the border and can spend same-wave deposits',()=>{
  const s=state({boardSize:7,soilChargeCaptured:true});
  put(s,g('Source',rule({range:0},deposit(6))),1,0);
  put(s,g('T',[rule({range:0},deposit(4)),rule({parts:[{range:0},CROSS]},send('equal',3))]),0,0);
  runSeason(s,null);
  assert.deepEqual([at(s,0,0).p,at(s,1,0).p,at(s,0,1).p],[1,7.5,1.5]);
});
test('low stock weights use 1/(1+P), highest picks the unique emptiest cell',()=>{
  for (const [mode,want] of [['low',[2,1,.5,.5]],['highest',[4,0,0,0]]]) {
    const s=fixture(mode,4,[0,1,3,3],4);
    runSeason(s,null);
    assert.deepEqual(moved(s),want);
  }
});
test('scheduled converters define coverage and capacity, no target preserves stock',()=>{
  for(const [mode,want] of [['covered',[1.5,0,0,1.5]],['capacity',[1,0,0,2]]]) {
    const s=fixture(mode);
    put(s,g('K',rule({range:0},convert(1))),3,2);
    put(s,g('K',rule({range:0},convert(2))),3,4);
    runSeason(s,null);
    assert.deepEqual(moved(s),want);
    assert.equal(s.stats.soil.converted,mode==='covered'?2.5:3);
    const none=fixture(mode);runSeason(none,null);assert.equal(at(none,3,3).p,6);
  }
});
test('single picks one target, reproducibly, without consuming the draw stream or always choosing north',()=>{
  for (const mode of ['single','highest','lottery']) {
    const chosen=new Set();
    for(let seed=1;seed<=40;seed++){
      const a=fixture(mode,6,undefined,3,seed), b=fixture(mode,6,undefined,3,seed);
      const before=a.rng.state();
      runSeason(a,null);runSeason(b,null);
      assert.deepEqual(moved(a),moved(b));assert.equal(a.rng.state(),before);
      assert.deepEqual(moved(a).slice().sort(),[0,0,0,3]);
      chosen.add(moved(a).indexOf(3));
    }
    assert.equal(chosen.size,4);
  }
});
