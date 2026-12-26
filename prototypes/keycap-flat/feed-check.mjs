// Plays the real game page with every way an event reaches its listeners. Same score each time, no page error. About half a minute.
// WHAT=look plays every score style instead, WHAT=way every way to travel in Merging, WHAT=digits every kind of number.
// ONLY=root plays one of them, VIEW=3d on the 3D board. SHOTS=<folder> also writes one picture strip for each: 12 pictures, GAP frames of 20 ms apart, after SKIP frames.
import puppeteer from '../forestbloom-explainer/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {SPARKS} from './src/event-beats.js';

const url=process.env.PAGE||new URL('../../docs/explorations/forest-bloom-word-game/breach-trees.html',import.meta.url).href,shots=process.env.SHOTS,what=process.env.WHAT||'feed';
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:60000});
try{
  const p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.setViewport({width:1366,height:768});
  await p.evaluateOnNewDocument(()=>{let t=1000,q=[];performance.now=()=>t;window.requestAnimationFrame=f=>q.push(f);window.step=n=>{for(let k=0;k<n;k++){t+=20;const r=q;q=[];for(const f of r)f(t)}}});
  await p.goto(url);await p.evaluate(()=>step(3));
  const at=i=>p.evaluate(i=>{const s=document.getElementById('stage'),b=s.getBoundingClientRect(),k=b.width/s.width,x=i%6,y=Math.floor(i/6);return[b.left+(Math.floor(s.width/2)+(x-y)*32)*k,b.top+(Math.floor((s.height-252)/2)+34+(x+y)*16+16)*k]},i);
  const told=()=>p.$eval('#say',e=>!/skip/.test(e.textContent)),finish=async()=>{let n=0;while(!await told()){await p.evaluate(()=>step(10));assert.ok(++n<200,'the telling ends')}return n*200};
  assert.equal(await p.$eval('#feed',e=>e.options.length),9);assert.equal(await p.$eval('#feed',e=>e.value),SPARKS[0]);
  if(shots)await p.screenshot({path:shots+'/game-page.png'});
  // A chain with all of it: two moves, then a Walnut that wakes the Aspen. A tree dies in the chain, another clears it, a third hears that.
  await p.click('#deck button:nth-child(2)');await p.click('#year');await p.evaluate(()=>step(1));await finish();
  await p.click('#trees button:nth-child(5)');for(const i of [30,32]){await p.mouse.click(...await at(i));await p.evaluate(()=>step(1));if(i===30)await finish()}
  if(process.env.VIEW){await finish();await p.select('#view',process.env.VIEW);await p.evaluate(()=>step(3))}
  const sets=process.env.ONLY?process.env.ONLY.split(','):await p.$eval('#'+what,e=>[...(e.querySelector('optgroup')??e).querySelectorAll('option')].map(o=>o.value));
  const totals=new Set();
  for(const set of sets){
    await p.select('#'+what,set);await p.evaluate(()=>step(1));assert.ok(!await told(),'choosing plays the last move again');
    const row=[],gap=+process.env.GAP||(what==='feed'?11:20),skip=+process.env.SKIP||(gap===20?100:0);if(shots&&skip)await p.evaluate(n=>step(n),skip);if(shots)for(let k=0;k<12;k++){await p.evaluate(n=>step(n),gap);row.push(await p.$eval('#stage',c=>c.toDataURL()))}
    const ms=row.length*gap*20+(row.length?skip*20:0)+await finish(),total=await p.$eval('#total',e=>e.textContent);totals.add(total);console.log((await p.$eval('#'+what,e=>e.selectedOptions[0].textContent)).padEnd(24),(ms/1000).toFixed(1)+' s',total);
    if(shots){const u=await p.evaluate(async row=>{const c=Object.assign(document.createElement('canvas'),{width:2088,height:0}),I=await Promise.all(row.map(async s=>{const i=new Image();i.src=s;await i.decode();return i})),w=I[0].width,h=I[0].height,x0=Math.max(0,(w-522)/2);c.height=3*h;const g=c.getContext('2d');I.forEach((i,k)=>g.drawImage(i,x0,0,522,h,k%4*522,Math.floor(k/4)*h,522,h));return c.toDataURL()},row);writeFileSync(shots+'/'+(what==='feed'?'game':what)+'-'+(set||'before')+'.png',Buffer.from(u.split(',')[1],'base64'))}
  }
  assert.equal(totals.size,1,'the look never changes the score: '+[...totals]);
  // The choice is still there after loading the page again.
  if(what==='feed'){await p.reload();assert.equal(await p.$eval('#feed',e=>e.value),sets.at(-1))}
  assert.deepEqual(errors,[]);console.log('ok');
}finally{await browser.close()}
