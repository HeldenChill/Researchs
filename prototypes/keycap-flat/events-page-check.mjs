// Presses every button of the event study in a hidden Chrome, with the page's clock stepped 16 ms per picture.
// SHOTS=<folder> also writes contact sheets and one picture of the whole page.
import puppeteer from '../forestbloom-explainer/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {EVENTS,SETS,newScript,nowScript,perform} from './src/event-beats.js';
import {SCENES,heard,single,chainDemo} from './src/event-scenes.js';

const url=process.env.PAGE||new URL('../../docs/explorations/forest-bloom-word-game/event-feedback.html',import.meta.url).href,shots=process.env.SHOTS;
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:60000});
try{
  const p=await browser.newPage(),errors=[];p.setDefaultTimeout(8000);
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.setViewport({width:1280,height:800});
  await p.evaluateOnNewDocument(()=>{let t=1000,q=[];performance.now=()=>t;window.requestAnimationFrame=f=>q.push(f);window.step=n=>{for(let k=0;k<n;k++){t+=16;const r=q;q=[];for(const f of r)f(t)}}});
  await p.goto(url);await p.evaluate(()=>step(3));
  const picture=()=>p.$eval('#stage',c=>c.toDataURL()),data=()=>p.evaluate(()=>({...document.body.dataset}));
  const rest=await picture();
  const sheets={new:[],now:[]};
  await p.click('[data-set=loud]');await p.evaluate(()=>step(3));
  for(const mode of ['new','now']){
    await p.click('#'+mode);
    for(const key of Object.keys(EVENTS)){
      const listeners=heard(key),{ms,beats}=(mode==='new'?newScript:nowScript)(key,SCENES[key],listeners);
      // Moments worth a look: the cause, the news under way or the first sign of it, and the end.
      const moments=mode==='new'?[beats.find(b=>b.kind==='shout').at+200,beats.find(b=>b.kind==='travel').at+170,ms+700]:[120,ms+700];
      await p.click(`[data-event=${key}]`);
      let at=0;const row=[];
      for(const m of moments){await p.evaluate(n=>step(n),Math.round((m-at)/16));at=m;row.push(await picture())}
      sheets[mode].push({key,row});
      const end=await data();
      assert.equal(end.playing,'',mode+' '+key+' ends');
      assert.equal(end.heard,mode==='new'?listeners.map(l=>l.i).join():'',mode+' '+key+': who keeps the sign');
      for(const f of row.slice(0,-1))assert.ok(f!==rest,mode+' '+key+' draws something');
      // The point of the new look: something is still there to read afterwards.
      if(mode==='new')assert.ok(row.at(-1)!==rest,key+': the sign stays');
    }
  }
  // Nobody listening, words on, half speed, the tour: they run without an error.
  await p.click('#new');await p.click('#nobody');await p.click('[data-event=birth]');await p.evaluate(()=>step(90));
  assert.equal((await data()).heard,'');await p.click('#nobody');await p.evaluate(()=>step(90));
  await p.click('#words');await p.click('[data-event=death]');await p.evaluate(()=>step(120));
  assert.equal(await p.$eval('#say',e=>e.textContent),'Rowan heard a death.');
  if(shots)await p.screenshot({path:shots+'/events-page.png'});
  await p.click('#words');await p.click('#slow');await p.click('#all');
  const seen=new Set();for(let k=0;k<120&&seen.size<5;k++){await p.evaluate(()=>step(20));const d=await data();if(d.playing)seen.add(d.playing)}
  assert.deepEqual([...seen],Object.keys(EVENTS),'the tour plays all five in order');
  await p.click('#slow');

  // The light sets: every button, on the sparse board.
  const run=ms=>p.evaluate(n=>step(n),Math.ceil(ms/16)),chips=()=>p.$$eval('#strip button',list=>list.map(b=>b.querySelector('img').alt+b.textContent));
  const news=beats=>beats.find(b=>b.kind!=='cause').at;
  for(const set of SETS.slice(1)){
    await p.click(`[data-set=${set.key}]`);
    for(const key of Object.keys(EVENTS)){
      const {ms,beats}=perform(set.key,single(key).waves),name=set.key+' '+key;
      await p.click(`[data-event=${key}]`);await run(news(beats)+200);
      assert.ok(await picture()!==rest||(await chips()).length,name+' tells something');
      await run(ms+900-news(beats)-200);
      const end=await data();
      assert.equal(end.playing,'',name+' ends');
      assert.equal(end.heard,heard(key).map(l=>l.i).join(),name+': who was told');
      if(set.key==='track'){const n=heard(key).length;assert.deepEqual(await chips(),[EVENTS[key].label+(n>1?'×'+n:'')],name+': one step on the strip')}
      else{assert.ok(await picture()!==rest,name+': something is left to read');assert.deepEqual(await chips(),[])}
    }
  }

  // The real chain, in every set.
  const demo=chainDemo(),told=waves=>waves.flat().flatMap(m=>m.to.map(l=>l.i)).join(),chains={},pages={};
  for(const set of SETS){
    await p.click(`[data-set=${set.key}]`);
    const {ms,beats}=perform(set.key,demo.waves),frames=[];let at=0;
    await p.click('#chain');
    for(let w=0;w<demo.waves.length;w++){
      const mine=beats.filter(b=>b.w===w),first=mine.find(b=>b.kind==='head')??mine.find(b=>b.kind!=='cause');
      // Loud: the moment the news is in flight. Light: the moment it has landed.
      const t=set.key==='loud'?(mine.find(b=>b.kind==='travel')??first).at+200:first?first.at+(set.key==='spark'?330:230):mine[0].at+500;
      await run(t-at);at=Math.ceil(t/16)*16;frames.push(await picture());
      if(w===1&&shots)await p.screenshot({path:`${shots}/page-${set.key}.png`});
    }
    chains[set.key]=frames;
    await run(ms+900-at);
    const end=await data();
    assert.equal(end.playing,'',set.key+' chain ends');
    assert.equal(end.heard,told(demo.waves),set.key+' chain: who was told');
    if(set.key==='track')assert.deepEqual(await chips(),['Planted','Woken×5','Death','Cleared','Woken×3','Woken']);
  }
  // On the track, a step of the strip plays that wave again.
  await p.click('[data-set=track]');await p.click('#chain');await run(perform('track',demo.waves).ms+900);
  await p.click('#strip button:nth-child(2)');await run(300);
  assert.equal((await data()).playing,'wave');await run(3000);
  assert.equal((await data()).heard,told([demo.waves[1]]));
  assert.equal((await chips()).length,6,'the strip stays whole');
  await p.click('#words');await p.click('#chain');await run(12000);
  assert.equal(await p.$eval('#say',e=>e.textContent),'Wave 7 of 7: Nobody heard a death.');
  await p.click('#words');await p.click('#now');await run(6000);
  assert.equal((await data()).playing,'');await p.click('#new');
  if(shots)for(const [key,frames] of Object.entries(chains)){
    const url=await p.evaluate(async frames=>{
      const c=Object.assign(document.createElement('canvas'),{width:4*408,height:Math.ceil(frames.length/4)*286}),g=c.getContext('2d');
      for(const [n,src] of frames.entries()){const img=new Image();img.src=src;await img.decode();const x=n%4*408,y=Math.floor(n/4)*286;g.drawImage(img,x,y);g.fillStyle='#fff';g.font='16px monospace';g.fillText('wave '+(n+1),x+6,y+16);g.fillStyle='#000';g.fillRect(x,y,408,2);g.fillRect(x,y,2,286)}
      return c.toDataURL();
    },frames);
    writeFileSync(`${shots}/chain-${key}.png`,Buffer.from(url.split(',')[1],'base64'));
  }
  if(shots)for(const [mode,rows] of Object.entries(sheets)){
    const url=await p.evaluate(async rows=>{
      const cols=rows[0].row.length,c=Object.assign(document.createElement('canvas'),{width:cols*408,height:rows.length*284}),g=c.getContext('2d');
      for(const [y,r] of rows.entries())for(const [x,src] of r.row.entries()){const img=new Image();img.src=src;await img.decode();g.drawImage(img,x*408,y*284);g.fillStyle='#fff';g.font='16px monospace';g.fillText(r.key,x*408+6,y*284+16);g.fillStyle='#000';g.fillRect(x*408,y*284,408,1);g.fillRect(x*408,y*284,1,284)}
      return c.toDataURL();
    },rows);
    writeFileSync(`${shots}/events-${mode}.png`,Buffer.from(url.split(',')[1],'base64'));
  }
  assert.deepEqual(errors.filter(e=>!/fonts\.g|ERR_INTERNET|Failed to load resource/.test(e)),[]);
  console.log('ok: every set plays every event and the chain, the strip replays a step, no page errors');
}finally{await browser.close()}
