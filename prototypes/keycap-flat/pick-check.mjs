// Checks what a click on a card means: the first is planted, the next ones pay (design 2026-12-26-forest-bloom-cards-pay-and-linden-hub).
import assert from 'node:assert/strict';
import {NONE,click,ready,aim,lead} from './src/pick.js';

let p=click(NONE,1,1);assert.deepEqual(p,{plant:1,paid:[]});assert.ok(!ready(p,1));
p=click(p,2,1);assert.deepEqual(p,{plant:1,paid:[2]});assert.ok(ready(p,1));
assert.deepEqual(click(p,2,1),{plant:1,paid:[]},'free again');
assert.deepEqual(click(p,1,1),NONE,'the tree again: all free');
assert.deepEqual(click(p,3,1),{plant:1,paid:[3]},'full: the one chosen first goes');
assert.deepEqual(click({plant:1,paid:[2,3]},4,2),{plant:1,paid:[3,4]});
assert.deepEqual(click({plant:1,paid:[]},2,0),{plant:2,paid:[]},'nothing to pay: another tree');
assert.ok(ready({plant:1,paid:[]},0));assert.ok(!ready(NONE,0));assert.ok(!ready({plant:1,paid:[2,3]},1),'too many do not fit either');
assert.deepEqual(aim('tree1'),{plant:'tree1',paid:[]},'another offer frees the cards');
assert.deepEqual(lead({plant:1,paid:[2]},1),{plant:1,paid:[2]},'dragged: it is the tree already');assert.deepEqual(lead({plant:1,paid:[2]},3),{plant:3,paid:[2]},'dragged: now this one is the tree');assert.deepEqual(lead({plant:1,paid:[2,3]},2),{plant:2,paid:[3]},'a tree does not absorb itself');
assert.deepEqual([NONE,p],[{plant:null,paid:[]},{plant:1,paid:[2]}],'nothing old was changed');
console.log('Pick: planted first, then absorbed OK');
