// Checks the event study without a page: who hears each event, and the order the beats are told in.
import test from 'node:test';
import assert from 'node:assert/strict';
import {EVENTS,SETS,SPARKS,BUDGET,wait,beat,chain,all,stagger,newScript,nowScript,perform,peak} from './src/event-beats.js';
import {BOARD,SCENES,heard,nameOf,single,chainDemo,apply} from './src/event-scenes.js';

const first=(list,kind)=>Math.min(...list.filter(b=>b.kind===kind).map(b=>b.at));
const end=b=>b.at+b.ms;
const script=(make,key,listeners=heard(key))=>make(key,SCENES[key],listeners).beats;

test('composition follows Motion Canvas: chain, all, stagger, wait',()=>{
  const a=beat(100,'a'),b=beat(50,'b');
  assert.deepEqual(chain(a,wait(20),b).beats.map(x=>[x.kind,x.at]),[['a',0],['b',120]]);
  assert.equal(chain(a,wait(20),b).ms,170);
  assert.deepEqual(all(a,b).beats.map(x=>[x.kind,x.at]),[['a',0],['b',0]]);
  assert.equal(all(a,b).ms,100);
  assert.deepEqual(stagger(30,a,b).beats.map(x=>[x.kind,x.at]),[['a',0],['b',30]]);
  assert.equal(stagger(30,a,b).ms,100);
});

test('the five events the trees can hear',()=>{
  assert.deepEqual(Object.keys(EVENTS),['planted','woken','death','cleared','birth']);
  assert.deepEqual(Object.values(EVENTS).map(e=>e.on),['neighbor planted','activate','death','remove','birth']);
  assert.equal(new Set(Object.values(EVENTS).map(e=>e.color)).size,5);
});

test('every scene has the listeners the simulator gives it',()=>{
  const names=Object.fromEntries(Object.keys(EVENTS).map(k=>[k,heard(k).map(l=>nameOf(l.i))]));
  assert.deepEqual(names,{planted:['Aspen'],woken:['Hawthorn','Oak'],death:['Rowan'],cleared:['Elder'],birth:['Cypress']});
});

test('only trees that just score carry a number, and it is the simulator\'s',()=>{
  assert.ok(heard('birth')[0].points>0,'Cypress scores on a birth');
  for(const key of ['planted','death','cleared'])assert.deepEqual(heard(key).map(l=>l.points),[0],key+' shows no number');
});

test('the board holds what the scenes point at',()=>{
  for(const [key,s] of Object.entries(SCENES))for(const i of s.source)assert.ok(i>=0&&i<36&&(key==='planted'?BOARD[i]===null:BOARD[i]),key+' source '+i);
  assert.ok(BOARD[SCENES.cleared.source[0]].dead,'clearing starts from a stump');
  assert.ok(!BOARD[SCENES.death.source[0]].dead,'death starts from a living tree');
});

test('new look: cause, then shout, then travel, then react',()=>{
  for(const key of Object.keys(EVENTS)){
    const b=script(newScript,key),cause=b.find(x=>x.kind==='cause'),shout=b.find(x=>x.kind==='shout'),travel=b.filter(x=>x.kind==='travel'),react=b.filter(x=>x.kind==='react');
    assert.ok(shout.at>=cause.at+cause.ms*.6,key+': the shout waits for the cause');
    assert.ok(first(b,'travel')>=end(cause),key+': nothing flies before the cause is over');
    assert.ok(first(b,'travel')>shout.at,key+': shout before travel');
    assert.equal(travel.length,heard(key).length,key);
    for(const [k,t] of travel.entries()){assert.equal(react[k].at,end(t),key+': reacts as the sign lands');assert.equal(react[k].i,t.to,key)}
    assert.ok(Math.max(...react.map(end))-shout.at<=1500,key+': heard within a second and a half');
  }
});

test('new look: several listeners are told one after another',()=>{
  const t=script(newScript,'woken').filter(x=>x.kind==='travel');
  assert.equal(t[1].at-t[0].at,110);
});

test('new look: nobody listening still shouts, then fades',()=>{
  const b=script(newScript,'birth',[]);
  assert.ok(b.some(x=>x.kind==='shout')&&b.some(x=>x.kind==='fade'));
  assert.ok(!b.some(x=>x.kind==='travel'||x.kind==='react'));
});

test('the look like the game now lights the listener before its cause, as the pixel page does',()=>{
  for(const key of ['death','cleared','birth']){
    const b=script(nowScript,key);
    assert.ok(first(b,'stir')<first(b,'cause'),key);
    assert.equal(b.find(x=>x.kind==='stir').woken,true,key+': same lightning as a woken tree');
    assert.ok(!b.some(x=>x.kind==='shout'||x.kind==='travel'),key);
  }
  const planted=script(nowScript,'planted');
  assert.ok(first(planted,'cause')<first(planted,'stir'));
  assert.equal(planted.find(x=>x.kind==='stir').woken,false,'a tree that heard planting only bounces');
});

// ---------- the real chain and the light sets ----------
const demo=chainDemo(),FOUR=['spark','floor','bubble','track'],LIGHT=[...FOUR,...SPARKS];
const told=waves=>waves.map(w=>w.map(m=>m.key+':'+m.to.length).sort().join(' '));

test('the chain comes from the simulator: seven waves, five woken at once, and no birth since Linden only lets trees breed at the end of a year',()=>{
  assert.deepEqual(told(demo.waves),['planted:1','woken:5','death:1','cleared:1','woken:3','woken:1','death:0']);
  const [,, third,fourth]=demo.waves,name=i=>nameOf(i,demo.board);
  assert.deepEqual(third.flatMap(m=>m.to.map(l=>name(l.i))).sort(),['Rowan']);
  assert.equal(third.find(m=>m.key==='death').how,'kill');
  assert.equal(fourth[0].from.length,2,'Rowan clears two stumps');
  assert.equal(demo.waves.at(-1)[0].how,'toll');
});

test('the board after the chain: the planting stands, the cleared cells are empty, the last tree is a stump',()=>{
  const end=demo.waves.flat().reduce(apply,demo.board),planted=demo.waves[0][0].from[0],gone=demo.waves[3][0].from,last=demo.waves.at(-1)[0].from[0];
  assert.ok(end[planted]&&!end[planted].dead);
  for(const i of gone)assert.equal(end[i],null);
  assert.ok(end[last].dead);
});

test('one icon stands over each listener as it reacts, and nothing else carries a sign',()=>{
  assert.equal(SPARKS.length,8);
  for(const set of SPARKS)for(const waves of [demo.waves,...Object.keys(EVENTS).map(k=>single(k).waves)]){
    const b=perform(set,waves).beats,head=b.filter(x=>x.kind==='head'),hop=b.filter(x=>x.kind==='hop');
    assert.deepEqual(head.map(x=>[x.i,x.at]),hop.map(x=>[x.i,x.at]),set);
    assert.deepEqual(head.map(x=>x.i),waves.flat().flatMap(m=>m.to.map(l=>l.i)),set+': every listener, once for each news');
    assert.ok(!b.some(x=>x.kind==='sign'||x.kind==='shout'),set);
    for(const r of b.filter(x=>x.kind==='run'))assert.ok(Math.abs(hop.find(x=>x.m===r.m&&x.i===r.to).at-r.at-r.ms)<=2,set+': it reacts as the light lands');
  }
});

test('thirteen sets, the first is the one already built',()=>{
  assert.deepEqual(SETS.map(x=>x.key),['loud',...LIGHT]);
  for(const key of Object.keys(EVENTS)){
    const {waves}=single(key),a=perform('loud',waves).beats,b=newScript(key,SCENES[key],heard(key)).beats;
    assert.deepEqual(a.map(x=>[x.kind,x.at,x.ms]),b.map(x=>[x.kind,x.at,x.ms]),key+': set 1 is unchanged');
  }
});

const signs=b=>['sign','spark','step'].includes(b.kind);
test('light sets: the cause first, then the news, and a death nobody hears shows only the death',()=>{
  for(const set of LIGHT)for(const key of Object.keys(EVENTS)){
    const b=perform(set,single(key).waves).beats,cause=b.find(x=>x.kind==='cause'),news=b.filter(x=>x.kind!=='cause');
    assert.ok(news.length&&Math.min(...news.map(x=>x.at))>=cause.at+cause.ms*.7,set+' '+key);
    assert.deepEqual(perform(set,single(key,true).waves).beats.map(x=>x.kind),['cause'],set+' '+key+': nobody');
  }
});

test('light sets keep the chain short and calm',()=>{
  const loud=perform('loud',demo.waves);
  for(const set of LIGHT){
    const s=perform(set,demo.waves);
    assert.ok(s.ms<=BUDGET,set+' takes '+s.ms);
    assert.ok(peak(s)<peak(loud),set+' shows '+peak(s)+' at once, loud '+peak(loud));
  }
});

test('light sets: a mark of one wave is gone before the next wave brings its news',()=>{
  for(const set of LIGHT){
    const b=perform(set,demo.waves).beats.filter(x=>x.kind!=='cause'&&x.kind!=='hop'&&x.kind!=='step');
    for(let w=0;w+1<demo.waves.length;w++){
      const next=Math.min(...b.filter(x=>x.w>w).map(x=>x.at));
      for(const m of b.filter(x=>x.w===w))assert.ok(m.at+m.ms<=next+1,set+': wave '+w+' '+m.kind+' ends '+(m.at+m.ms)+', next news '+next);
    }
  }
});

test('one bubble with a count stands for four or more at once',()=>{
  const b=perform('bubble',demo.waves).beats.filter(x=>x.kind==='sign');
  assert.deepEqual(b.filter(x=>x.w===1).map(x=>x.group),[5]);
  assert.equal(b.filter(x=>x.w===4).length,3);
});

test('the chain as the game shows it now: every tree lights before anything is cleared, born or dead',()=>{
  const b=perform('now',demo.waves).beats,lastStir=Math.max(...b.filter(x=>x.kind==='stir').map(x=>x.at)),m=demo.waves.flat();
  for(const c of b.filter(x=>x.kind==='cause'&&['death','cleared','birth'].includes(m[x.m].key)))assert.ok(c.at>lastStir);
});

test('the game look clears before the death: a tree still standing is not cleared, and the replay holds',()=>{
  const moments=demo.waves.flat(),causes=perform('now',demo.waves).beats.filter(b=>b.kind==='cause').sort((a,b)=>a.at-b.at);
  const end=causes.reduce((board,b)=>apply(board,moments[b.m]),demo.board);
  const late=demo.waves[2].find(m=>m.key==='death').from[0];
  assert.ok(demo.waves[3][0].from.includes(late),'the killed tree is one of the two that are cleared');
  assert.ok(end[late].dead,'it stays a stump: its clearing came while it still stood');
});
