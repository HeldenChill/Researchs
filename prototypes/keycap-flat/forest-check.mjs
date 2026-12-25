// Checks the bridge between the pixel page and the simulator's group set: hand-worked cases, then random boards and whole games
// against the simulator itself. Rules only, no browser, a few seconds.
import assert from 'node:assert/strict';
import os from 'node:os';
import {makePacer} from '../forestbloom-sim/experiments/dead-paths/pass-1/pacer.mjs';
import {makeState,placeTree} from '../forestbloom-sim/src/board.js';
import {placeStep,endSeason} from '../forestbloom-sim/src/economy.js';
import {makeRng} from '../forestbloom-sim/src/rng.js';
import {breed} from '../forestbloom-sim/src/breed.js';
import {mergeTrees,abilitiesOf,abilityOf} from '../forestbloom-sim/src/merge.js';
import {N,CFG,KINDS,START,pure,cardOf,childrenOf,lifeLeft,marksOf,plant,year,reachOf,noLand,pairs,birthPrice,laterMates,kin} from './src/forest.js';
import {news,causes,lostTo} from './src/news.js';

os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);const pacer=makePacer(); // the CPU budget of this PC
const J=JSON.stringify,near=(a,b,note='')=>assert.ok(Math.abs(a-b)<1e-9,note+' '+a+' is not '+b);
const kind=name=>KINDS.findIndex(k=>k.name.endsWith(name)),empty=()=>Array(36).fill(null),dry=()=>Array(36).fill(0);
const T=(name,more)=>({...pure(kind(name)),age:1,...more}),dead=(name,lived,stood=1)=>({dead:true,...pure(kind(name)),lived,stood});
const at=(cells,ground={})=>{const b=empty(),d=dry();for(const i in cells)b[i]=cells[i];for(const i in ground)d[i]=ground[i];return [b,d]};
const doing=c=>abilitiesOf(c.genome.rules[0]).map(d=>abilityOf(d)).join();
const bornOf=r=>r.steps.flatMap(s=>s.births),byOf=r=>bornOf(r).map(b=>b.by);

assert.equal(KINDS.length,14);assert.equal(N,6);
// Marks of the life strip: whole years left and the part of one more.
const cell=(life,worn,age)=>({genome:{lifespan:life},worn,age});
assert.deepEqual([marksOf(cell(8,.8,3)),marksOf(cell(8,0,0)),marksOf(cell(4,1,3)),marksOf(cell(10,1.7000000000000002,3))],[{full:4,part:.2},{full:8,part:0},{full:0,part:0},{full:5,part:.3}]);
{ // Fig takes two years of the oldest host and scores its age.
  const r=year(...at({14:T('Fig'),15:T('Oak',{age:3})}),1),[s]=r.steps;near(r.gained,30);
  assert.deepEqual(s.paid,[{i:15,by:14,years:2,why:'strangle'}]);assert.deepEqual(s.deaths,[]);assert.equal(s.board[15].age,4);assert.equal(s.board[15].worn,2);
}
{ // It takes the last years: the host dies, feeds the soil and leaves a stump that knows what it was.
  const r=year(...at({14:T('Fig'),15:T('Oak',{age:8,worn:2,wait:2})}),1),[s]=r.steps;near(r.gained,80);
  assert.deepEqual(s.deaths,[{i:15,how:'kill',by:[14],add:80}]);assert.deepEqual(s.paid,[{i:15,by:14,years:2,why:'strangle'}]);
  const x=s.board[15];assert.deepEqual([x.dead,x.s,x.lived,s.soil[15]],[true,kind('Oak'),8,8]);
}
{ // Walnut wakes Sequoia, which acts first and then pays a year.
  const r=year(...at({14:T('Walnut'),15:T('Sequoia',{age:4,wait:2})},{15:2}),1),[s]=r.steps,[a,b]=s.fires;near(r.gained,60);
  assert.deepEqual(b.from,[{i:15,n:40}]);assert.equal(b.toll,1);assert.deepEqual(b.parts,[{name:'dirt',add:.5,from:15}]);assert.deepEqual(b.by,[0]);assert.equal(a.i,14);
  assert.deepEqual(s.paid,[{i:15,by:14,years:1,why:'toll'}]);assert.equal(s.board[15].worn,1);
}
{ // Woken in its last year: it scores, then dies.
  const r=year(...at({14:T('Walnut'),15:T('Oak',{age:11,wait:2})}),1),[s]=r.steps;near(r.gained,20);
  assert.deepEqual(s.deaths,[{i:15,how:'toll',by:[14],add:0}]);assert.equal(s.board[15].lived,11);assert.equal(s.soil[15],11);
}
const corners=(more={})=>at({7:T('Oak',{age:6,wait:2}),21:T('Oak',{age:6,wait:2}),...more});
{ // Linden lets the trees around it breed with each other. Both pay a tenth of their life and rest 2 years, Linden pays nothing.
  const r=year(...corners({14:T('Linden')}),1),[s]=r.steps;near(r.gained,0);
  assert.equal(s.births.length,1);assert.deepEqual([s.births[0].by,s.births[0].forced,s.births[0].back],[[7,21],false,false]);assert.deepEqual(s.births[0].from.map(c=>c.s),[kind('Oak'),kind('Oak')]);
  assert.deepEqual(s.paid,[{i:7,by:7,years:1.2,why:'birth'},{i:21,by:21,years:1.2,why:'birth'}]);
  assert.deepEqual([7,21,14].map(i=>[s.board[i].rest,s.board[i].worn]),[[2,1.2],[2,1.2],[0,0]]);
  assert.deepEqual(byOf(year(...corners(),1)),[],'without Linden corners do not touch');
  assert.deepEqual(byOf(year(...corners({14:T('Linden',{age:7})}),1)),[],'a Linden that dies this year joins nobody any more');
}
{ // Two trees grown side by side breed at the year's end, and Cypress hears that in the second step.
  const r=year(...at({14:T('Oak',{age:6,wait:2}),15:T('Maple',{age:7,wait:2}),20:T('Cypress',{age:3})}),1),[a,b]=r.steps;
  near(a.gained,0);assert.deepEqual([a.births[0].by,a.births[0].forced],[[15,14],false]);near(b.gained,45);near(a.board[14].worn,1.2);near(a.board[15].worn,1);
}
const [seeder]=childrenOf(pure(kind('Rowan')),pure(kind('Linden')));
{ // Rowan's body with Linden's birth brings back the tree it clears.
  const r=year(...at({13:T('Cypress',{age:2}),14:{...seeder,age:2},15:dead('Oak',7),20:T('Sequoia',{age:11,wait:2})}),1),s=r.steps[1];near(s.gained,9);
  assert.deepEqual(s.cleared,[{i:20,by:14}]);const [b]=s.births;assert.deepEqual([b.by,b.back],[[14,20],true]);assert.deepEqual([b.card.s,b.card.gift,J(b.card.genome)],[kind('Sequoia'),null,J(KINDS[kind('Sequoia')])]);
  near(s.board[14].worn,1);assert.deepEqual([s.board[15],s.board[20]],[null,null]);
}
{ // Yew counts a cross. A tree of age 0 gives no piece.
  const r=year(...at({14:T('Yew',{age:3}),16:T('Sequoia',{age:7,wait:2}),2:T('Birch',{age:0}),8:T('Hawthorn',{age:2})},{14:1}),1);near(r.gained,33.75);
  assert.deepEqual(r.steps[0].fires[0].from,[{i:8,n:6},{i:16,n:21}]);
}
{ // Maple counts one tree of each group.
  const r=year(...at({14:T('Maple'),15:T('Oak'),13:T('Birch'),8:T('Aspen'),20:T('Yew',{age:0,wait:1}),21:T('Hawthorn',{age:4})}),1),m=r.steps[0].fires.find(f=>f.i===14);near(r.gained,182);
  assert.deepEqual(m.from,[{i:8,n:30},{i:20,n:30},{i:21,n:30}]);near(m.own,1.5);near(m.value,135);
}
{ // The first board of the page.
  const {board,soil}=START;assert.equal(new Set(board.filter(c=>c&&!c.dead).map(c=>c.s)).size,14);
  const p=plant(board,soil,32,pure(kind('Birch')),1),[s]=p.steps;
  // Until 2026-12-26 two Lindens were woken too, 17 fires, and their two births woke the Cypress: 39 points × 1.75 for each, × 2.25 and × 1.25, 238.875 of the 936.375 points that reached Aspen. 697.5 × 2.5 are left.
  near(p.gained,1743.75);assert.deepEqual([0,1,2].map(w=>s.fires.filter(f=>f.wave===w).length),[1,15,0]);assert.equal(s.births.length,0);assert.equal(s.fires[0].i,31);
  const y=year(board,soil,1);near(y.gained,586.375-238.875);assert.deepEqual(byOf(y),[[25,31]]); // the same 238.875 points of the Cypress. Walnut and Aspen side by side stay
  assert.deepEqual(pairs(board,soil,1),byOf(y));
}
{ // The two children of a pair, without luck.
  const kids=(a,b)=>childrenOf(pure(kind(a)),pure(kind(b))).map(c=>[c.s,c.gift,doing(c)]);
  assert.deepEqual(kids('Rowan','Linden'),[[kind('Rowan'),kind('Linden'),'clear,birth'],[kind('Linden'),null,'birth']]);
  assert.deepEqual(kids('Birch','Linden'),[[kind('Birch'),kind('Linden'),'boost,birth'],[kind('Linden'),kind('Birch'),'birth,boost']]);
  assert.deepEqual(kids('Oak','Birch'),[[kind('Oak'),null,'points'],[kind('Birch'),null,'boost']]);
  assert.deepEqual(kids('Oak','Oak'),[[kind('Oak'),null,'points']]);
  assert.equal(childrenOf(pure(kind('Alder')),pure(kind('Rowan')))[0].genome.rules[0].do[1].amount,10,'a joined ability starts small');
  // An ability that came from a grandparent still names that grandparent.
  const [half]=childrenOf(pure(kind('Oak')),pure(kind('Aspen')));assert.deepEqual([half.gift,doing(half)],[kind('Aspen'),'points,wake']);
  const later=childrenOf(pure(kind('Hawthorn')),half).find(c=>c.s===kind('Hawthorn'));assert.deepEqual([doing(later),later.gift],['points,wake',kind('Aspen')]);
}
{ // What a tree changes from where it stands.
  const hit=(b,i)=>reachOf(b,i).hit;
  assert.deepEqual(hit(at({14:T('Sequoia')})[0],14),[14]);
  assert.deepEqual(hit(at({14:T('Fig'),15:T('Oak',{age:3}),13:T('Yew',{age:5}),20:T('Birch',{age:9})})[0],14),[13]);
  assert.deepEqual(hit(at({14:T('Maple'),15:T('Oak'),13:T('Birch'),8:T('Aspen'),20:T('Yew',{age:0}),21:T('Hawthorn',{age:4})})[0],14),[8,20,21]);
  const roots=reachOf(at({14:T('Aspen'),15:T('Oak'),16:T('Birch'),17:T('Hawthorn'),30:T('Oak')})[0],14);assert.deepEqual(roots.hit,[15,17],'Birch cannot be woken, 30 is not joined');assert.deepEqual(roots.edges,[[14,15],[15,16],[16,17]]);assert.equal(roots.depth.get(17),3);
  assert.deepEqual(hit(at({14:T('Rowan'),15:T('Oak'),13:dead('Fig',4)})[0],14),[13]);
  // From the dead one card: of the one that lived longest. Too old to pay, it only clears.
  const does=(b,i)=>Object.fromEntries(reachOf(b,i).acts),two=o=>at({14:{...seeder,age:2,...o},8:dead('Oak',5),13:dead('Fig',7),15:dead('Yew',7)})[0];
  assert.deepEqual(does(two({}),14),{8:['clear'],13:['clear','birth'],15:['clear']});assert.deepEqual(does(two({age:9}),14),{8:['clear'],13:['clear'],15:['clear']});
  // Linden joins every tree around it that may still breed. The Yew of 11 years would die of the price.
  const around=c=>does(at({14:{...c,age:2},8:T('Yew',{age:3}),13:T('Maple',{age:5}),15:T('Yew',{age:11})})[0],14),[hub]=childrenOf(pure(kind('Birch')),pure(kind('Linden')));
  assert.deepEqual(around(pure(kind('Linden'))),{8:['birth'],13:['birth']});assert.deepEqual(around(hub),{8:['boost','birth'],13:['boost','birth'],15:['boost']});
  // A boost also helps a tree that only wakes others: it multiplies what comes back.
  assert.deepEqual(hit(at({14:T('Birch'),15:T('Aspen'),13:T('Alder'),20:T('Oak')})[0],14),[15,20]);
}
{ // Aspen's body with Fig's ability: the price for being woken, paid while planting. That stump stands through one year's end more.
  const [taker]=childrenOf(pure(kind('Aspen')),pure(kind('Fig')));assert.equal(doing(taker),'wake,life');
  const b=at({14:{...taker,age:1},15:T('Oak',{age:11,wait:2})})[0],p=plant(b,dry(),13,pure(kind('Yew')),1),[s]=p.steps;
  assert.deepEqual(s.paid.map(q=>[q.i,q.by,q.years,q.why]),[[13,14,1,'toll'],[15,14,1,'toll']]);assert.deepEqual(s.deaths,[{i:15,how:'toll',by:[14],add:0}]);assert.equal(s.board[15].stood,0);
  const one=year(s.board,s.soil,2).steps.at(-1);assert.equal(one.board[15].stood,1);assert.equal(year(one.board,one.soil,3).steps.at(-1).board[15],null);
}
assert.ok(Math.abs(lifeLeft(T('Alder',{age:3,worn:.8}))-4.2)<1e-9);
{ // The inputs stay as they were.
  const was=J([START.board,START.soil,KINDS]);plant(START.board,START.soil,32,pure(1),5);year(START.board,START.soil,5);reachOf(START.board,31);childrenOf(START.board[0],START.board[31]);assert.equal(J([START.board,START.soil,KINDS]),was);
}

// ---------- what a move did to lives ----------
assert.deepEqual(['Birch','Aspen','Rowan','Oak'].map(n=>birthPrice(pure(kind(n)))),[.4,.8,1,1.2]);
{ // Every year lost is remembered by cause, on the living tree and on its stump.
  const [born]=year(...corners({14:T('Linden')}),1).steps;
  assert.deepEqual([7,21,14].map(i=>born.board[i].lost),[{birth:1.2,kids:1},{birth:1.2,kids:1},undefined]);
  assert.deepEqual(year(...at({14:T('Fig'),15:T('Oak',{age:3})}),1).steps[0].board[15].lost,{strangle:2});
  assert.deepEqual(year(...at({14:T('Fig'),15:T('Oak',{age:8,worn:2,wait:2,lost:{birth:2,kids:2}})}),1).steps[0].board[15].lost,{birth:2,kids:2,strangle:2});
  assert.deepEqual(year(...at({14:T('Walnut'),15:T('Sequoia',{age:4,wait:2})},{15:2}),1).steps[0].board[15].lost,{toll:1});
  const [,after]=year(...at({14:T('Oak',{age:6,wait:2}),15:T('Maple',{age:7,wait:2}),20:T('Cypress',{age:3})}),1).steps; // paid in the first step, still there after the second
  assert.deepEqual([after.board[14].lost,after.board[15].lost],[{birth:1.2,kids:1},{birth:1,kids:1}]);
}
{ // Who a new tree could have children with once both are grown: the same answer as running the years.
  assert.deepEqual(laterMates(at({14:T('Sequoia',{age:0}),15:T('Sequoia'),13:T('Sequoia',{age:9}),30:T('Sequoia')})[0],14),[{j:15,years:7}]);
  const quiet=['Oak','Birch','Yew','Alder','Maple','Sequoia'],met=[0,0]; // they take no years from each other
  for(const a of quiet)for(const b of quiet)for(let age=0;age<KINDS[kind(b)].lifespan;age++){
    await pacer.tick();
    let [board,ground]=at({14:T(a,{age:0,wait:2}),15:T(b,{age,wait:2,rest:age%3})});const said=laterMates(board,14)[0]?.years??0;let real=0;
    for(let n=1;n<=14&&!real;n++){const r=year(board,ground,n);if(r.steps.some(s=>s.births.some(x=>x.by.includes(14)&&x.by.includes(15))))real=n;({board,soil:ground}=r.steps.at(-1))}
    assert.equal(said,real,a+' beside '+b+' of age '+age);met[real?1:0]++;
  }
  assert.ok(met[0]>30&&met[1]>100,'both answers happen: '+met);
  // The same through a Linden, as long as it stands. This one never has a child itself: it rests.
  assert.deepEqual(laterMates(at({7:T('Oak',{age:0}),21:T('Oak'),14:T('Linden',{age:0,rest:99})})[0],7),[{j:21,years:7}],'the seventh year is its last');
  assert.deepEqual(laterMates(at({7:T('Oak',{age:0}),21:T('Oak'),14:T('Linden',{age:1,rest:99})})[0],7),[],'dead before they are grown');
  assert.deepEqual(laterMates(at({7:T('Oak',{age:0}),21:T('Oak')})[0],7),[]);
  const rnd=makeRng(9),seen=[0,0];
  for(let k=0;k<40;k++){
    await pacer.tick();
    const c=7*(1+rnd.int(4)),[p,q]=rnd.pick([[-7,7],[-5,5],[-7,-5],[-6,1],[-1,1],[-7,6],[-1,-6],[-6,7]]).map(d=>c+d),a=rnd.pick(quiet),b=rnd.pick(quiet);
    let [board,ground]=at({[p]:T(a,{age:0,wait:2}),[q]:T(b,{age:rnd.int(KINDS[kind(b)].lifespan),wait:2}),[c]:T('Linden',{age:rnd.int(3),rest:99})});const said=laterMates(board,p).find(m=>m.j===q)?.years??0;let real=0;
    for(let n=1;n<=14&&!real;n++){const r=year(board,ground,n);if(byOf(r).some(l=>l.includes(p)&&l.includes(q)))real=n;({board,soil:ground}=r.steps.at(-1))}
    assert.equal(said,real,a+' in '+p+' and '+b+' in '+q+', Linden in '+c);seen[real?1:0]++;
  }
  assert.ok(seen[0]>5&&seen[1]>5,'both answers happen: '+seen);
}
assert.deepEqual([lostTo({birth:2.4,kids:2,strangle:2}),lostTo({toll:1}),causes({strangle:2}),causes({birth:4.8,strangle:2})],['2.4 years to births, 2 to strangling','1 year to being woken','strangling took 2','births took 4.8, strangling 2']);
const name=c=>c.genome.name,told=(result,board)=>news(result,board,name).map(n=>n.why+': '+n.text);
const yearOf=cells=>{const [b,d]=at(cells);return told(year(b,d,1),b)};
assert.deepEqual(yearOf({14:T('Fig'),15:T('Oak',{age:3})}),['strangle: Strangler Fig strangled Oak: −2 years.']);
assert.deepEqual(yearOf({14:T('Fig'),15:T('Oak',{age:8,worn:2,wait:2,lost:{birth:2,kids:2}})}),['death: Strangler Fig strangled Oak to death, at 8 of 12 years. Births had taken 2.']);
assert.deepEqual(yearOf({14:T('Walnut'),15:T('Sequoia',{age:4,wait:2})}),['toll: Walnut woke Sequoia: −1 year.']);
assert.deepEqual(yearOf({14:T('Walnut'),15:T('Oak',{age:11,wait:2})}),['death: Walnut woke Oak for its last year, at 11 of 12 years.']);
assert.deepEqual(yearOf({14:T('Linden',{age:4}),15:T('Cypress',{age:6})}),['birth: Births took years: Cypress 1.2 and Linden 0.8.']);
assert.deepEqual(yearOf({14:T('Linden',{age:4}),15:T('Oak',{age:6,wait:2}),30:T('Linden',{age:4}),31:T('Oak',{age:6,wait:2})}),['birth: Births took years: 2 Oaks 1.2 each and 2 Lindens 0.8 each.'],'parents of one name and price are counted');
assert.deepEqual(yearOf({14:T('Birch',{age:3})}),['death: Birch died of old age.']);
assert.deepEqual(yearOf({14:T('Birch',{age:3}),17:T('Birch',{age:3})}),['death: 2 Birches died of old age.']);
assert.deepEqual(yearOf({14:T('Birch',{age:3}),17:T('Aspen',{age:7,worn:.8,lost:{birth:.8,kids:1}})}),['death: Birch and Aspen died of old age.'],'it reached its full age');
assert.deepEqual(yearOf({14:T('Oak',{age:3,wait:2})}),[]);
{ // Trees that die before their time are named one by one, three at most.
  const short=T('Sequoia',{age:9,worn:2,wait:2,lost:{birth:2,kids:2}}),line='death: Sequoia died early, at 10 of 12 years: births took 2.';
  assert.deepEqual(yearOf({0:short,2:short,4:short,12:short,14:short}),[line,line,line,'death: 2 more trees died early.']);
}
{ // The case that hid: a half-grown Cypress, dead of births and the Fig. The Fig is seen on the first board, the end by hand.
  const {board,soil}=START,p=plant(board,soil,32,pure(kind('Birch')),1),planted=[...board];planted[32]={...pure(kind('Birch')),age:0,worn:0};
  assert.ok(told(p,planted).includes('strangle: Strangler Fig strangled Cypress and Maple: −2 years each.'),told(p,planted).join('|'));
  const next=yearOf({14:T('Cypress',{age:5,worn:6.8,lost:{birth:4.8,kids:4,strangle:2}})});
  assert.ok(next.includes('death: Cypress died early, at 6 of 12 years: births took 4.8, strangling 2.'),next.join('|'));
}

// ---------- against the simulator ----------
const x=i=>i%N,y=i=>Math.floor(i/N);
const same=(step,st,note)=>[...st.cells.values()].forEach((cell,i)=>{
  const c=step.board[i],n=note+' cell '+i;near(step.soil[i],cell.soil,n+' soil');assert.equal(!!c?.dead,!!cell.snag,n);
  if(cell.snag){assert.equal(c.lived,cell.snag.lived,n);assert.equal(c.stood,cell.snag.age??0,n);assert.equal(J(c.genome),J(cell.snag.genome),n)}
  else if(cell.tree){const t=cell.tree;assert.deepEqual([c.age,c.wait,c.rest,J(c.genome)],[t.age,t.countdown[0],t.cooldown,J(t.genome)],n);near(c.worn,t.worn??0,n+' worn')}
  else assert.equal(c,null,n);
});
const kids=r=>bornOf(r).map(b=>J(b.card.genome));
const rng=makeRng(77),pool=KINDS.map((_,s)=>pure(s)),card=()=>rng.int(3)?rng.pick(pool.slice(14)):pool[rng.int(14)];
for(let n=0;n<240;n++){await pacer.tick();const a=n<80?pool[rng.int(14)]:rng.pick(pool),b=n<80?pool[rng.int(14)]:rng.pick(pool);pool.push(cardOf(breed(a.genome,b.genome,rng,CFG),a,b))}
for(let n=0;n<30;n++)pool.push(seeder); // seldom made by luck, and it has a rule of its own
assert.ok(pool.slice(14).every(c=>c.genome.name.startsWith(KINDS[c.s].name)));
{ // gift: a second ability that the body's kind does not have always names a kind that has it.
  let n=0;for(const c of pool){const second=abilitiesOf(c.genome.rules[0])[1],own=k=>abilitiesOf(KINDS[k].rules[0]).some(d=>abilityOf(d)===abilityOf(second));if(!second){assert.equal(c.gift,null);continue}if(own(c.s)&&c.gift===null)continue;n++;assert.ok(c.gift!==null&&own(c.gift),J(c))}
  assert.ok(n>40,n+' gifts');
}
let births=0,deaths=0,paid=0,scored=0,back=0,pieces=0;
// What a step tells must add up.
const sound=(result,first,note)=>{
  let before=first;for(const s of result.steps){
    near(s.fires.filter(f=>!f.by.length).reduce((a,f)=>a+f.value,0),s.gained,note+' roots pay everything');
    for(const f of s.fires){near(f.from.reduce((a,p)=>a+p.n,0),f.base,note+' pieces');near(1+f.parts.reduce((a,p)=>a+p.add,0),f.own,note+' multiplier');assert.ok(f.from.every(p=>p.n>0));pieces+=f.from.length}
    const lost=i=>before[i]&&!before[i].dead&&!(s.board[i]&&!s.board[i].dead);
    for(let i=0;i<36;i++)assert.equal(s.deaths.filter(d=>d.i===i).length,lost(i)?1:0,note+' one cause for each lost tree');
    for(let i=0;i<36;i++)if(before[i]&&!before[i].dead&&s.board[i]&&!s.board[i].dead)near(s.board[i].worn-(before[i].worn??0),s.paid.filter(p=>p.i===i).reduce((a,p)=>a+p.years,0),note+' years add up');
    for(const p of s.paid)assert.ok(p.years>0&&before[p.i]&&!before[p.i].dead);
    const gone=c=>(c?.lost?.birth??0)+(c?.lost?.strangle??0)+(c?.lost?.toll??0);
    for(let i=0;i<36;i++)if(before[i]&&!before[i].dead&&s.board[i])near(gone(s.board[i])-gone(before[i]),s.paid.filter(p=>p.i===i).reduce((a,p)=>a+p.years,0),note+' years are remembered');
    for(const b of s.births){births++;if(b.back){back++;assert.ok(s.cleared.some(c=>c.i===b.by[1]&&c.by===b.by[0]))}else assert.ok(b.by.every(i=>before[i]&&!before[i].dead))}
    deaths+=s.deaths.length;paid+=s.paid.length;before=s.board;
  }
  for(const {text} of news(result,first,c=>c.genome.name))assert.ok(text&&!/undefined|NaN/.test(text),note+' '+text);
};
for(let n=0;n<60;n++){
  await pacer.tick();
  let order=0;const mixed=rng.shuffle([...Array(36).keys()]),board=empty(),soil=dry().map(()=>rng.int(4));
  for(const i of mixed){const k=rng.int(10);if(k<3)continue;const c=card(),life=c.genome.lifespan;
    if(k<4){board[i]={dead:true,...c,lived:rng.int(9),stood:rng.int(2)};continue}
    const age=rng.int(life),worn=rng.int(3)?0:Math.round(rng.next()*Math.max(0,life-age-1)*10)/10,e=c.genome.rules[0].when.every;board[i]={...c,age,worn,rest:rng.int(3),wait:e?1+rng.int(e):0,order:order++}}
  const real=()=>{const st=makeState(n+1,CFG);board.forEach((c,i)=>{const cell=st.cells.get(x(i)+','+y(i));cell.soil=soil[i];if(c?.dead)cell.snag={tags:['deadwood'],blight:false,fromId:1000+i,age:c.stood,lived:c.lived,genome:c.genome}});
    for(const [i,c] of [...board.entries()].filter(([,c])=>c&&!c.dead).sort((p,q)=>p[1].order-q[1].order)){const t=placeTree(st,c.genome,x(i),y(i),{age:c.age,countdown:[c.wait]});t.worn=c.worn;t.cooldown=c.rest}return st};
  const free=board.indexOf(null),mine=card(),note='board '+n;
  const a=real(),gained=placeStep(a,mine.genome,x(free),y(free)),p=plant(board,soil,free,mine,n+1);near(p.gained,gained,note);same(p.steps.at(-1),a,note+' planting');assert.deepEqual(kids(p),a.born.map(b=>J(b.child)));
  const b=real(),{gainAuto}=endSeason(b),q=year(board,soil,n+1);near(q.gained,gainAuto,note);same(q.steps.at(-1),b,note+' year');assert.deepEqual(kids(q),b.store.map(s=>J(s.genome)));
  const planted=[...board];planted[free]={...mine,age:0,worn:0};sound(p,planted,note);sound(q,board,note);if(gained||gainAuto)scored++;
}
// Who can breed with whom around a cell. Linden on 14, Oak and Maple at two of its corners, all grown: three pairs, and one of them has a child this year. Without the Linden the two never meet.
{
  const who=(name,age)=>({...pure(KINDS.findIndex(k=>k.name===name)),age,worn:0,rest:0}),put=(...l)=>{const b=empty();for(const [i,name,age] of l)b[i]={...who(name,age),order:i};return b},around=(b,i,land)=>{const k=kin(b,i,pairs(b,dry(),1,land),land);return [k.region.sort((a,b)=>a-b),k.pairs.sort((p,q)=>p[0]-q[0]||p[1]-q[1])]};
  const grown=[[7,'Oak',7],[21,'Maple',6]],hub=put(...grown,[14,'Linden',5]),[region,all]=around(hub,14);assert.deepEqual(region,[7,8,9,13,14,15,19,20,21]);assert.deepEqual(all.map(([a,b])=>[a,b]),[[7,14],[7,21],[14,21]]);assert.equal(all.filter(p=>p[2]).length,1);
  assert.deepEqual(around(put(...grown),7),[[1,6,7,8,13],[]]);assert.deepEqual(around(hub,7)[1].map(p=>p[1]),[14,21],'through the Linden');
  const young=put(...grown,[14,'Linden',0]);assert.ok(around(young,14)[1].some(p=>!p[2]),'not yet grown: later');
  // A Burrow makes its two ends neighbors.
  const land=noLand();land.ground[0]={kind:'burrow',link:35};land.ground[35]={kind:'burrow',link:0};assert.deepEqual(around(put([0,'Oak',7],[35,'Maple',6]),0,land),[[0,1,6,35],[[0,35,true]]]);
}
// Whole games: over the page's cells, and in one simulator state that is never taken apart.
for(let g=0;g<10;g++){
  const st=makeState(1,CFG);let board=empty(),soil=dry(),step=0;
  for(let t=0;t<14;t++){
    await pacer.tick();
    const free=board.map((c,i)=>c?-1:i).filter(i=>i>=0);if(free.length)for(let k=0;k<2;k++){
      const open=board.map((c,i)=>c?-1:i).filter(i=>i>=0),i=open[rng.int(open.length)],c=card(),seed=g*100+ ++step;if(i===undefined)break;
      st.rng=makeRng(seed);const gained=placeStep(st,c.genome,x(i),y(i)),r=plant(board,soil,i,c,seed);near(r.gained,gained,'game '+g+' planting '+t);({board,soil}=r.steps.at(-1));same(r.steps.at(-1),st,'game '+g+' planting '+t);
    }
    const seed=g*100+ ++step;st.rng=makeRng(seed);const {gainAuto}=endSeason(st),r=year(board,soil,seed);near(r.gained,gainAuto,'game '+g+' year '+t);const before=board;({board,soil}=r.steps.at(-1));same(r.steps.at(-1),st,'game '+g+' year '+t);sound(r,before,'game '+g+' year '+t);
  }
}
assert.ok(scored>50&&births>60&&back>5&&deaths>60&&paid>150&&pieces>400,[scored,births,back,deaths,paid,pieces].join());
console.log(`Forest: hand-worked cases, 120 random turns and 10 whole games against the simulator, ${births} births (${back} from the dead), ${deaths} deaths, ${paid} payments in years and ${pieces} pieces OK`);
await pacer.finish();{const {peak1sMsUpperBound,pauses,avgOneCpu,wallMs}=pacer.report();console.log('CPU',J({peak1sMsUpperBound,pauses,avgOneCpu,wallMs}))}
