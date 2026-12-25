// Checks the words of the cards: every rule of the simulator's trees and of all their children is told in known words, with nothing changed.
import assert from 'node:assert/strict';
import {KINDS,pure,childrenOf,ruleOf} from './src/forest.js';
import {sentence,signsOf} from './src/words.js';

// The signs are drawn on canvases, here nobody looks at them.
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},drawImage(){}}),toDataURL:()=>''})};
const {WORDS,KINDSOF,pieces,facts}=await import('./src/glossary.js');

const cards=[...KINDS.keys()].map(pure);for(let a=0;a<14;a++)for(let b=a+1;b<14;b++)cards.push(...childrenOf(pure(a),pure(b)));
const used=new Set(),on={activate:'woken','neighbor planted':'planted',death:'death',remove:'cleared',birth:'birth'};
for(const c of cards){
  const text=sentence(c),list=pieces(text),keys=list.filter(p=>p.key).map(p=>p.key),rule=ruleOf(c);keys.forEach(k=>used.add(k));
  assert.equal(list.map(p=>p.text).join(''),text);assert.equal(new Set(keys).size,keys.length,'once each');
  // What it does, whom and when, against the rule itself.
  const said=new Set(keys);for(const s of signsOf(c)){const k=s;assert.ok(said.has(k)||k==='child'&&said.has('card'),text+' lacks '+k)}
  for(const t of rule.filter?.tags??[])assert.ok(said.has(t==='deadwood'?'dead':t),text+' lacks '+t);
  if(rule.when.every)assert.ok(said.has('clock'),text);if(rule.when.on)assert.ok(said.has(on[rule.when.on]),text+' lacks '+rule.when.on);
  if(rule.pick===1)assert.ok(said.has('oldest'),text);if(rule.pick==='per group')assert.ok(said.has('each'),text);
  // The short facts say the same.
  const f=facts(c),html=f.map(x=>x.html).join(' ');assert.ok(!/undefined|NaN|\[object|null/.test(html),html);assert.ok(!/-\d/.test(html),html);assert.equal(f.length,2+signsOf(c).length);
  for(const t of rule.filter?.tags??[])assert.ok(html.includes('data-w="'+(t==='deadwood'?'dead':t)+'"'),html);
  if(process.argv[2]&&c.gift===null&&cards.indexOf(c)<14)console.log(f.map(x=>x.html.replace(/<[^>]+>/g,'')).join(' | '));
}
for(const [k,[name,kind,,text]] of Object.entries(WORDS)){assert.ok(name&&KINDSOF[kind]&&text.length<125,k+' '+text.length);if(!used.has(k))console.log('not on a card today:',k)}
assert.deepEqual(['breeds with','breed with'].map(t=>pieces(t)[0].key),['child','child']);
for(const [k,w] of Object.entries(WORDS))assert.ok(!/\bseeds?\b/i.test(w[0]+' '+w[3]),k+' says seed'); // the card is the seed (owner, 2026-12-26)
assert.match(WORDS.pioneer[3],/Birch, Aspen, Walnut, Alder, Elder/);
console.log(cards.length+' cards, '+used.size+' words used OK');
