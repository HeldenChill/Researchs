// Checks grounds on the page's side, without a browser: the bridge to the simulator, the start land and the shop. A few seconds.
// One test per ground is in forestbloom-sim/test/ground.test.js.
import assert from 'node:assert/strict';
import {makeRng} from '../forestbloom-sim/src/rng.js';
import * as hand from './src/hand.js';
import {KINDS,pure,noLand,plant,year,pairs,reachOf,laterMates,lifeLeft,helps,childrenOf} from './src/forest.js';
import {GROUNDS} from './src/grounds.js';
import {PRICE,SOLD,start,startLand,priceOf,buy as buyWith} from './src/run.js';

// Any cards pay here, what they buy is what counts. Which cards go: run-check.mjs.
const buy=(run,deck,what,arg)=>buyWith(run,deck,what,arg,hand.payable(deck).slice(-priceOf(run,what)).map(c=>c.id));
const J=JSON.stringify,near=(a,b,note='')=>assert.ok(Math.abs(a-b)<1e-6,note+' '+a+' is not '+b);
const kind=name=>KINDS.findIndex(k=>k.name.endsWith(name)),dry=()=>Array(36).fill(0),T=(name,more)=>({...pure(kind(name)),age:1,wait:9,rest:99,...more});
const at=cells=>Array.from({length:36},(_,i)=>cells[i]??null),on=(grounds,past={})=>{const l=noLand();for(const i in grounds)l.ground[i]={kind:grounds[i]};for(const i in past)l.past[i]=past[i];return l};
const PLAIN=Object.keys(GROUNDS).filter(k=>GROUNDS[k].kind==='plain'),SPECIAL=Object.keys(GROUNDS).filter(k=>GROUNDS[k].kind==='special');
const beside=(a,b)=>Math.abs(a%6-b%6)+Math.abs(Math.floor(a/6)-Math.floor(b/6))===1;
const sums=r=>{for(const s of r.steps)for(const f of s.fires)near(1+f.parts.reduce((n,p)=>n+p.add,0),f.own,'parts of '+f.i)};
function random(rng,grounds){
  const board=Array.from({length:36},(_,i)=>{const n=rng.int(10);if(n<4)return null;const k=pure(rng.int(14)),life=k.genome.lifespan;return n<5?{dead:true,...k,lived:1+rng.int(9),stood:0}:{...k,age:rng.int(life),worn:0,rest:rng.int(3),order:i}});
  const land=noLand();if(grounds)for(let i=0;i<36;i++){if(rng.int(2))land.ground[i]={kind:rng.pick([...PLAIN,...SOLD])};land.past[i]=rng.int(9)}
  if(grounds){const a=rng.int(18),b=a+14+rng.int(4);land.ground[a]={kind:'burrow',link:b};land.ground[b]={kind:'burrow',link:a}}
  return {board,soil:Array.from({length:36},()=>rng.int(6)),land};
}

{ // No ground, no difference: the argument left out, or an empty land.
  const rng=makeRng(11);
  for(let s=1;s<=200;s++){
    const {board,soil}=random(rng),i=board.findIndex(c=>!c),card=pure(rng.int(14)),tree=board.findIndex(c=>c&&!c.dead);
    if(i>=0)assert.equal(J(plant(board,soil,i,card,s)),J(plant(board,soil,i,card,s,noLand())));assert.equal(J(year(board,soil,s)),J(year(board,soil,s,noLand())));
    assert.equal(J(pairs(board,soil,s)),J(pairs(board,soil,s,noLand())));assert.equal(J([...reachOf(board,tree).acts]),J([...reachOf(board,tree,noLand()).acts]));
  }
}
{ // The page's score is the simulator's, and it can say why. Aspen on Twin acts twice.
  const grove=at({14:T('Aspen',{age:2,order:0}),8:T('Oak',{age:2,order:1}),15:T('Maple',{age:2,order:2}),20:T('Sequoia',{age:5,order:3})}),go=(land,soil=dry())=>plant(grove,soil,13,pure(kind('Birch')),1,land);
  for(const [land,n] of [[on({}),337.5],[on({14:'twin'}),675],[on({15:'twin'}),472.5],[on({13:'twin'}),540],[on({14:'ash'}),562.5],[on({20:'sand'}),412.5]]){const r=go(land);near(r.gained,n);sums(r)}
  assert.equal(go(on({14:'twin'})).steps[0].fires.filter(f=>f.i===14).length,2);
  const wet=dry();wet[14]=4;const well=go(on({14:'well'}),wet);near(well.gained,1012.5);sums(well);
  const oak=well.steps[0].fires.find(f=>f.i===8);assert.deepEqual(oak.parts.find(p=>p.kind==='well'),{name:'ground',kind:'well',add:1,from:14});
  assert.deepEqual(go(on({13:'twin'})).steps[0].fires[0].parts,[{name:'boost',add:1,from:13}],'Birch twice');
  assert.deepEqual(go(on({14:'ash'})).steps[0].fires[0].parts[0],{name:'ground',kind:'ash',add:1,from:14});
}
{ // Random boards full of grounds: reasons always add up, and what was given is not changed.
  const rng=makeRng(12);let fires=0;
  for(let s=1;s<=200;s++){const {board,soil,land}=random(rng,true),was=J([board,soil,land]),r=year(board,soil,s,land),i=board.findIndex(c=>!c);sums(r);if(i>=0)sums(plant(board,soil,i,pure(rng.int(14)),s,land));fires+=r.steps.reduce((n,x)=>n+x.fires.length,0);assert.equal(J([board,soil,land]),was)}
  assert.ok(fires>500,'boards that do something');
}
{ // Years lived on a cell add up, whoever lived there and whatever killed it. Oak lives 12 years.
  const old=on({},{14:5}),r=year(at({14:T('Oak',{age:11}),0:T('Oak',{age:2})}),dry(),1,old),s=r.steps.at(-1);
  assert.equal(s.board[14].lived,12);assert.equal(s.past[14],17);assert.equal(s.past[0],0);assert.equal(old.past[14],5);
  const fig=year(at({14:T('Fig',{wait:1}),15:T('Oak',{age:8,worn:2})}),dry(),1).steps[0];assert.equal(fig.board[15].dead,true);assert.equal(fig.past[15],8);
}
{ // Clay and Frost as the page shows them.
  const c=plant(at({}),dry(),14,pure(kind('Birch')),1,on({14:'clay'})).steps[0];assert.equal(lifeLeft(c.board[14]),7);assert.equal(c.board[14].lost,undefined);assert.deepEqual(c.paid,[]);
  const two=at({14:T('Oak',{age:0,rest:0}),15:T('Oak',{age:0,rest:0})});assert.equal(laterMates(two,14).length,1);assert.deepEqual(laterMates(two,14,on({15:'frost'})),[]);assert.deepEqual(laterMates(two,14,on({14:'frost',15:'frost'})),[]);
  const grown=at({14:T('Oak',{age:7,rest:2}),15:T('Oak',{age:7,rest:0})});assert.deepEqual(laterMates(grown,14,on({14:'frost',15:'frost'})),[{j:15,years:2}]);
}
{ // Which special grounds did something, for the flash of their rim. Plain dirt never flashes.
  const grove=at({14:T('Aspen',{age:2,order:0}),8:T('Oak',{age:2,order:1})}),wet=dry();wet[15]=4;const go=(land,soil=dry(),name='Birch')=>plant(grove,soil,13,pure(kind(name)),1,land).steps[0].worked;
  assert.deepEqual(go(on({})),[]);assert.deepEqual(go(on({14:'twin',8:'loam'})),[14]);assert.deepEqual(go(on({13:'twin'})),[13],'Birch gives twice');assert.deepEqual(go(on({15:'well'}),wet),[15]);assert.deepEqual(go(on({15:'well'})),[],'a Well without soil');
  assert.deepEqual(go(on({13:'warm'}),dry(),'Oak'),[13]);assert.deepEqual(go(on({13:'warm'})),[],'Birch does not wake');assert.deepEqual(go(on({13:'echo'})),[],'Aspen is near anyway');
  const far=at({35:T('Aspen',{age:2}),34:T('Oak',{age:2})});assert.deepEqual(plant(far,dry(),0,pure(kind('Birch')),1,on({0:'echo'})).steps[0].worked,[0]);
  const cold=year(at({14:T('Oak',{age:3}),0:T('Birch',{age:3})}),dry(),1,on({14:'frost',1:'frost'})).steps[0];assert.deepEqual(cold.worked,[14]);assert.equal(cold.board[14].age,3);
}
{ // Memory, Seedbed and Wild, told on the page.
  const old=at({14:T('Sequoia',{age:2,wait:1})}),one=land=>year(old,dry(),1,land).steps[0],m=one(on({14:'memory'},{14:9}));
  near(m.gained,110);assert.deepEqual(m.fires[0].from,[{i:14,n:110}]);assert.deepEqual(m.worked,[14]);near(one(on({14:'memory'})).gained,20);assert.deepEqual(one(on({14:'memory'})).worked,[]);near(one(on({},{14:9})).gained,20);
  const birch=at({14:T('Birch',{age:3})}),gone=year(birch,dry(),1,on({14:'seedbed'})).steps;assert.equal(year(birch,dry(),1,on({})).steps.length,1);assert.equal(gone.length,2,'told although nobody hears it');
  assert.deepEqual(gone[1].births,[{by:[14,14],from:[pure(1),pure(1)],card:pure(1),forced:true,back:true,free:true}]);assert.deepEqual([gone[1].paid,gone[1].worked],[[],[14]]);assert.deepEqual(pairs(birch,dry(),1,on({14:'seedbed'})),[]);
  const fig=year(at({14:T('Oak',{age:10,order:0}),20:T('Strangler Fig',{wait:1,order:1}),13:T('Cypress',{age:4,order:2})}),dry(),1,on({14:'seedbed'})).steps[0];
  assert.equal(fig.deaths[0].how,'kill');assert.equal(fig.births.length,1);assert.equal(fig.fires.length,2,'Cypress hears the birth');assert.deepEqual(fig.fires[1].by,[0],'its points go to the Fig');sums({steps:[fig]});
  const wild=(name,cells,land)=>year(at({14:T(name,{wait:1}),...cells}),dry(),1,land).steps[0],oak=wild('Oak',{20:T('Sequoia')},on({20:'wild'}));near(oak.gained,20);assert.deepEqual(oak.worked,[20]);
  assert.deepEqual(wild('Maple',{20:T('Oak')},on({20:'wild'})).worked,[],'as without Wild');assert.deepEqual(wild('Maple',{20:T('Oak'),8:T('Oak')},on({20:'wild'})).worked,[20]);
  assert.deepEqual([helps('memory',null,0,0),helps('memory',null,0,5),helps('seedbed',null,0),helps('wild',null,0)],[false,true,true,true]);
}
{ // Burrow on the page: 7 and 28 are joined.
  const l=on({7:'burrow',28:'burrow'});l.ground[7].link=28;l.ground[28].link=7;const b=at({7:T('Oak',{wait:1,age:2,order:0}),28:T('Aspen',{age:2,order:1})});
  const s=year(b,dry(),1,l).steps[0];near(s.gained,20);assert.deepEqual(s.worked.sort((a,b)=>a-b),[7,28]);sums({steps:[s]});near(year(b,dry(),1,on({})).gained,0);
  assert.deepEqual(reachOf(b,7,l).hit,[28]);assert.deepEqual(reachOf(b,7).hit,[]);assert.deepEqual(reachOf(b,28,l).edges,[[28,7]],'roots go through');
  const boosted=year(at({7:T('Sequoia',{wait:1,age:2}),28:T('Birch',{age:0})}),dry(),1,l).steps[0];near(boosted.gained,30);sums({steps:[boosted]});assert.deepEqual(boosted.worked.sort((a,b)=>a-b),[7,28]);
  const grown=at({7:T('Oak',{age:8,rest:0,order:0}),28:T('Oak',{age:8,rest:0,order:1})});assert.deepEqual(pairs(grown,dry(),1,l),[[7,28]]);assert.deepEqual(pairs(grown,dry(),1),[]);
  assert.deepEqual(laterMates(at({7:T('Oak',{age:0,rest:0}),28:T('Oak',{age:0,rest:0})}),7,l),[{j:28,years:7}]);
}
{ // What the dark cells in the shop say.
  const oak=T('Oak'),birch=T('Birch'),aspen=T('Aspen');assert.deepEqual([helps('loam',oak,0),helps('sand',oak,0),helps('ash',birch,0),helps('ash',aspen,0),helps('loam',null,0)],[true,false,false,true,true]);
  assert.deepEqual([helps('sunny',oak,0),helps('sunny',T('Walnut'),0),helps('sunny',aspen,0)],[true,false,false]);
  // Linden has no clock, no points and wakes nobody: twice the same region is nothing more. With the boost of Birch it is.
  const linden=T('Linden'),both={...childrenOf(linden,birch)[0],age:1,worn:0,rest:0};
  assert.deepEqual(['twin','sunny','warm','meadow','well'].map(g=>helps(g,linden,0)),[false,false,false,false,true]);assert.deepEqual([helps('twin',both,0),helps('twin',oak,0)],[true,true]);assert.deepEqual([helps('well',oak,0),helps('well',null,0),helps('warm',oak,0),helps('warm',null,0),helps('frost',oak,0)],[true,true,false,true,true]);
}
{ // The land a run starts with.
  const cells=new Set(),kinds=new Set();
  for(let s=1;s<=200;s++){
    const {ground,past}=startLand(s*1000),by={};ground.forEach((g,i)=>{if(g){(by[g.kind]??=[]).push(i);cells.add(i);kinds.add(g.kind)}});assert.deepEqual(past,dry());
    assert.equal(Object.keys(by).length,3);for(const k in by){assert.ok(PLAIN.includes(k),k);assert.equal(by[k].length,3);assert.ok(by[k].every(a=>by[k].some(b=>beside(a,b)))&&by[k].flatMap(a=>by[k].filter(b=>beside(a,b))).length>=4,'one patch')}
  }
  assert.equal(cells.size,36);assert.deepEqual([...kinds].sort(),[...PLAIN].sort());
  assert.equal(J(startLand(7000)),J(startLand(7000)));assert.equal(J(start(7000).land),J(startLand(7000)));assert.notEqual(J(startLand(7000)),J(startLand(8000)));
}
{ // The shop.
  const {run:r0,deck:d0}=start(5000),deck=hand.add({...d0,hand:[]},Array.from({length:30},(_,k)=>pure(k%14)),0),shop=(plain,special,more)=>({...r0,state:'shop',offers:{trees:[0,1],plain,special,rule:null},...more}),seeds=d=>d.store.length;
  const board=at({7:T('Oak',{age:3}),8:{dead:true,...pure(kind('Oak')),lived:3,stood:0}}),arg=(cell,more)=>({cell,soil:dry(),land:startLand(5000),board,...more});
  assert.deepEqual(PRICE,{tree:2,plain:1,rich:3,special:3,slow:2,rule:5,remove:2,reroll:1});assert.deepEqual([priceOf(shop('loam','frost'),'plain'),priceOf(shop('rich','frost'),'plain'),priceOf(shop('loam','frost'),'special'),priceOf(shop('loam','warm'),'special'),priceOf(shop('loam','memory'),'special')],[1,3,3,2,2]);
  assert.ok(SOLD.every(k=>SPECIAL.includes(k)));
  const run=shop('loam','frost'),was=J([run,deck,board]),a=buy(run,deck,'special',arg(7));
  assert.deepEqual(a.land.ground[7],{kind:'frost'});assert.equal(seeds(deck)-seeds(a.deck),3);assert.equal(a.board,undefined);assert.equal(buy(a.run,a.deck,'special',arg(8)),null,'one per offer');
  const b=buy(a.run,a.deck,'plain',arg(7,{land:a.land}));assert.deepEqual(b.land.ground[7],{kind:'loam'},'the new one replaces the old');assert.equal(seeds(a.deck)-seeds(b.deck),1);assert.deepEqual(b.land.past,a.land.past);
  for(const cell of [-1,36,undefined])assert.equal(buy(run,deck,'plain',arg(cell)),null);assert.equal(buy(run,deck,'plain'),null);
  assert.equal(buy(run,deck,'special',arg(7,{land:a.land})),null,'the same ground again would be a waste');assert.equal(buy(run,{...deck,store:deck.store.slice(0,2)},'special',arg(7)),null,'too few cards');
  const hole=shop('loam','burrow'),dug=buy(hole,deck,'special',arg(7,{to:28}));
  assert.deepEqual([dug.land.ground[7],dug.land.ground[28]],[{kind:'burrow',link:28},{kind:'burrow',link:7}]);for(const to of [undefined,7,8,14,36])assert.equal(buy(hole,deck,'special',arg(7,{to})),null,'not on '+to);
  for(const [a,b] of [[7,28],[28,7]])assert.equal(buy(hole,deck,'special',arg(a,{to:b,land:dug.land})),null,'joined already');
  const moved=buy(hole,deck,'special',arg(28,{to:3,land:dug.land}));assert.deepEqual([7,28,3].map(i=>moved.land.ground[i]),[null,{kind:'burrow',link:3},{kind:'burrow',link:28}],'the old other end is gone');
  const over=buy(hole,deck,'plain',arg(7,{land:dug.land}));assert.deepEqual([7,28].map(i=>over.land.ground[i]),[{kind:'loam'},null]);
  const well=buy(shop('loam','well'),deck,'special',arg(7));assert.deepEqual([well.land.ground[7],well.soil[7],well.soil[8]],[{kind:'well'},2,0],'a Well brings its soil');
  const clay=buy(shop('clay','twin'),deck,'plain',arg(7));assert.equal(clay.board[7].worn,-3);assert.equal(clay.board[7].lost,undefined);assert.equal(board[7].worn,undefined);
  for(const cell of [8,9])assert.equal(buy(shop('clay','twin'),deck,'plain',arg(cell)).board,undefined,'nobody stands there');
  const rich=buy(shop('rich','twin'),deck,'plain',arg(7,{land:a.land}));assert.equal(rich.soil[7],4);assert.equal(rich.land,undefined,'the ground stays');assert.deepEqual(rich.run.rich,[7]);
  assert.equal(buy(shop('rich','twin',{rich:[7]}),deck,'plain',arg(7)),null,'rich once');
  const plains=new Set(),specials=new Set();let r=run,d=deck;
  for(let k=0;k<200;k++){const n=buy({...r,rerolls:k%40},hand.add(d,Array.from({length:41},()=>pure(0)),0),'reroll');for(const w of ['plain','special'])assert.notEqual(n.run.offers[w],r.offers[w],'new offers are new');r={...n.run,seed:r.seed+1000};plains.add(r.offers.plain);specials.add(r.offers.special)}
  assert.deepEqual([...plains].sort(),[...PLAIN,'rich'].sort());assert.deepEqual([...specials].sort(),[...SOLD].sort());assert.equal(J([run,deck,board]),was,'nothing old was changed');
}
console.log('Grounds: bridge, reasons, years lived, start land and shop OK');
