import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectCode} from '../src/keyboard-input.mjs';
const ev=o=>({code:'KeyS',ctrlKey:false,metaKey:false,altKey:false,repeat:false,target:{tagName:'BODY'},...o});
test('ignores modifiers and non-layout keys',()=>{
 assert.equal(inspectCode(ev({})),'KeyS');
 for(const k of ['ctrlKey','metaKey','altKey','repeat'])assert.equal(inspectCode(ev({[k]:true})),null,k);
 for(const code of ['Space','Tab','Enter','Digit1'])assert.equal(inspectCode(ev({code})),null,code);
 for(const tagName of ['INPUT','SELECT','TEXTAREA','BUTTON'])assert.equal(inspectCode(ev({target:{tagName}})),null,tagName);
 assert.equal(inspectCode(ev({target:null})),'KeyS');
});
