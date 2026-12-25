// Checks what the page says about a tree: its signs, its sentence, its arrows and its age. Rules only, under a second.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {KINDS,pure,childrenOf} from './src/forest.js';
import {signsOf,sizesOf,groupOf,drift,sentence} from './src/words.js';

// The signs are drawn on canvases, here nobody looks at them.
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},drawImage(){}}),toDataURL:()=>''})};
const {ICON,partIcon,signIcon}=await import('./src/icons.js');
const {kinds,stands,draw,stageOf}=await import('./src/pixel-trees.js');
const {shade,LAND}=await import('./src/land.js');
// Shades of the ground by its soil.
assert.deepEqual([0,.5,1,2,3,4,8,16,31,32,500].map(shade),[0,0,1,2,2,3,4,5,5,6,6]);assert.equal(LAND.length,7);

const kind=name=>KINDS.findIndex(k=>k.name.endsWith(name)),of=name=>pure(kind(name)),J=JSON.stringify;
const child=(a,b)=>childrenOf(of(a),of(b))[0];
const with_=(card,change)=>{const genome=structuredClone(card.genome);change(genome);return {...card,genome}};
assert.deepEqual(KINDS.map((_,s)=>signsOf(pure(s)).join(' ')),['points','boost','wake','child','clear points','hurry','strangle points','points','feed','wake','points','points','points','points']);
assert.deepEqual(['Oak','Birch','Aspen','Rowan','Walnut','Fig','Yew','Alder'].map(n=>sizesOf(of(n)).join('|')),['20','+0.5','','|20','1','2|×10','×3','1']);
assert.deepEqual(KINDS.map((_,s)=>groupOf(pure(s))),['broadleaf','pioneer','pioneer','flowering','flowering','pioneer','flowering','conifer','pioneer','pioneer','broadleaf','broadleaf','conifer','conifer']);
const said={
  Oak:'scores 20 for each pioneer tree next to it, every 2 years',
  Birch:'adds 0.5× to scoring and waking trees next to it',
  Aspen:'wakes all trees joined by roots, when a tree is planted beside it',
  Linden:'lets the trees next to it breed with each other',
  Rowan:'clears dead trees next to it and scores 20 for each, when a tree dies beside it',
  Walnut:'wakes all trees next to it, each pays 1 year of its life, every year',
  Fig:'strangles the oldest broadleaf or conifer tree next to it, takes 2 years of its life and scores 10 per year of its age, every 2 years',
  Yew:'scores 3 per year of age for each tree in a cross, 2 cells far, every year',
  Alder:'adds 1 soil under trees next to it, every 2 years',
  Elder:'wakes all trees next to it, when a dead tree beside it is cleared',
  Hawthorn:'scores 20 for each flowering tree next to it, when woken',
  Maple:'scores 30 for one tree of each group next to it, every 2 years',
  Sequoia:'scores 10 per year of its own age, every 2 years',
  Cypress:'scores 3 per year of age for each tree next to it, when a tree is born beside it'
};
for(const n in said)assert.equal(sentence(of(n)),said[n]);
assert.equal(sentence(child('Rowan','Linden')),'clears dead trees next to it and gives back the card of the longest-lived one, when a tree dies beside it');
assert.equal(sentence(child('Birch','Linden')),'adds 0.5× to scoring and waking trees next to it and lets them breed with each other');
assert.equal(sentence(child('Linden','Birch')),'lets the trees next to it breed with each other and adds 0.5× to each');
assert.equal(sentence(with_(of('Linden'),g=>{g.rules[0].reach.range=2})),'lets the trees up to 2 cells away breed with each other');
assert.equal(sentence(child('Oak','Walnut')),'scores 20 for each pioneer tree next to it and wakes them, each pays 1 year of its life, every 2 years');
assert.equal(sentence(child('Yew','Fig')),'scores 3 per year of age for each tree in a cross, 2 cells far and takes 1 year of life from each, every year');
{ // Fig's body that wakes: the host only pays when it is woken, so this is Walnut's price and no strangling.
  const c=child('Fig','Walnut');assert.deepEqual([signsOf(c),sizesOf(c)],[['hurry'],['2']]);assert.equal(sentence(c),'wakes the oldest broadleaf or conifer tree next to it, which pays 2 years of its life, every 2 years');
}
let two=0;for(let a=0;a<14;a++)for(let b=0;b<14;b++)for(const c of childrenOf(pure(a),pure(b))){
  const s=sentence(c),signs=signsOf(c);assert.ok(s.length>12&&!/undefined|NaN|\[object|null/.test(s),s);assert.ok(signs.length>0&&signs.length<3&&signs.every(n=>ICON[n]),J(signs));assert.equal(sizesOf(c).length,signs.length);if(signs.length>1)two++;
  assert.deepEqual(drift(c),{life:0,range:0,when:0,abilities:signs.map(()=>0)},'a child without luck has no arrow: '+s);
}
assert.ok(two>80,two+' with two signs');
assert.deepEqual(drift(with_(of('Oak'),g=>{g.lifespan=10})),{life:-1,range:0,when:0,abilities:[0]});
assert.deepEqual(drift(with_(of('Oak'),g=>{g.rules[0].do[0].amount=30;g.rules[0].reach.range=2;g.rules[0].when.every=3})),{life:0,range:1,when:-1,abilities:[1]});
assert.deepEqual(drift(with_(of('Fig'),g=>{g.rules[0].do[0].amount=-3;g.rules[0].do[1].amount.times=8})).abilities,[1,-1]);
assert.deepEqual(drift(with_(child('Oak','Alder'),g=>{g.rules[0].do[1].amount=2})).abilities,[0,1]);
{ // Every start a rule can have has its own sign.
  assert.ok(!ICON.kill&&!ICON.speed);for(const n in ICON)assert.ok(signIcon(n));for(const k of KINDS)for(const part of ['when','where','whom'])assert.ok(partIcon(part,k.rules[0]));
  const signs=readFileSync(new URL('./src/icons.js',import.meta.url),'utf8');for(const on of ['neighbor planted','activate','death','birth','remove'])assert.match(signs,new RegExp("[ {,]'?"+on+"'?:"),on+' has a sign');
}
{ // Drawings, and how a tree ages: old means that few years are left, however they were lost.
  for(const list of [kinds,stands,draw])assert.equal(list.length,14);assert.deepEqual(kinds.map(k=>k.name),KINDS.map(k=>k.name.split(' ').at(-1)));
  const at=(name,age,worn=0)=>stageOf({...of(name),age,worn});
  assert.deepEqual([0,1,2,3].map(a=>at('Birch',a)),[0,1,2,3]);assert.deepEqual([at('Sequoia',9),at('Sequoia',10),at('Sequoia',7,3),at('Oak',0,10)],[2,3,3,3]);
}
console.log('Words: 14 trees and all their children named, '+two+' with two signs, arrows OK');
