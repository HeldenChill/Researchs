// Browser check for ground-styles.html: both boards and from four sides, calm like the dirt, each ground its own picture and visible under trees. Pass a folder for pictures.
// PART=wide|phone|works runs one part.
import puppeteer from '../forestbloom-explainer/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import assert from 'node:assert/strict';
import {join} from 'node:path';
const url=new URL('../../docs/explorations/forest-bloom-word-game/ground-styles.html',import.meta.url).href,SEEN=40;
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:30000});
try{
  const p=await browser.newPage(),errors=[],wait=ms=>new Promise(r=>setTimeout(r,ms)),shot=name=>process.argv[2]?p.screenshot({path:join(process.argv[2],name+'.png')}):0;p.on('pageerror',e=>errors.push(e.message));p.setDefaultNavigationTimeout(20000);
  const part=process.env.PART;
  for(const [w,h] of [[1280,760],[390,844]].filter(([w])=>!part||part===(w>900?'wide':'phone'))){
    await p.setViewport({width:w,height:h});await p.goto(url);await wait(500);assert.deepEqual(errors,[]);
    assert.equal(await p.$$eval('.set button',l=>l.length),15);
    const wide=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll('button,#info *')].map(e=>e.scrollWidth-e.clientWidth>1&&getComputedStyle(e).display!=='inline'?e.textContent.slice(0,20):0).filter(Boolean)]);assert.deepEqual(wide,[0],'nothing cut off at '+w);
    const board=await p.$eval('#stage',e=>e.getBoundingClientRect().width),half=await p.evaluate(()=>{const r=document.getElementById('play').getBoundingClientRect();return r.left<1&&r.bottom<=Math.max(innerHeight,document.body.scrollHeight)});
    assert.ok(half&&board>(w>900?800:380),'the board has its room at '+w+': '+board);
    const pics=await p.$$eval('.set img',l=>l.map(i=>i.src));assert.equal(new Set(pics).size,15,'fifteen different pictures');
    await shot('all-'+w);await p.keyboard.press('b');await wait(80);await shot('run-'+w);await p.keyboard.press('b');
    if(w<900)continue;
    const seen=await p.evaluate(()=>seen()),low=Object.entries(seen).filter(([,n])=>n<SEEN);console.log('pixels seen under trees',JSON.stringify(seen));assert.deepEqual(low,[],'can be seen');
    const four=[];for(let k=0;k<4;k++){four.push(await p.$eval('#stage',c=>c.toDataURL()));await shot('turn'+k);await p.keyboard.press('q');await wait(80)}assert.equal(new Set(four).size,4,'four sides');
    const depth=await p.evaluate(()=>depth());for(const k in depth){assert.ok(depth[k].other>=85,k+' shows its own material down its side, '+depth[k].other+'%');assert.equal(depth[k].over,0,k+' is level with the dirt around')}
    // Calm (owner: the first cells were too noisy). Rings, furrows and a rim are drawn shapes, so those four may change color more often.
    const busy=await p.evaluate(()=>busy());console.log('color changes per 100 pixels',JSON.stringify(busy));
    for(const k in busy)assert.ok(busy[k]<=(['memory','seedbed','echo','well'].includes(k)?4:2.2)*busy.dirt,k+' is calm: '+busy[k]+', dirt '+busy.dirt);
  }
  if(!part||part==='works'){
  await p.setViewport({width:1280,height:760});await p.goto(url);await wait(400);await p.keyboard.press('t');await p.keyboard.press('s');await wait(100);await shot('bare-soil');
  // The rim and the sign light up after a click and go away again. Reduced motion holds one picture, so the time does not matter.
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  const lit=await p.evaluate(async()=>{const c=document.getElementById('stage'),pic=()=>new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer),frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))),b=document.querySelector('[data-key=twin]');b.focus();await frame();const before=pic();b.click();await frame();const now=pic();await new Promise(r=>setTimeout(r,900));await frame();const after=pic(),n=(a,b)=>{const x=new Uint8Array(a.buffer),y=new Uint8Array(b.buffer);let many=0,most=0;x.forEach((v,i)=>{const d=Math.abs(v-y[i]);many+=d>2;most=Math.max(most,d)});return [many,most]};return [...n(before,now),...n(before,after)]});
  assert.ok(lit[0]>500,'it lights up: '+lit);console.log('lit up, most, left over, most',lit.join(' '));assert.equal(lit[2],0,'and goes away'); // one step of rounding is allowed: Chrome moves a canvas that is read often off the graphics card
  await p.click('[data-key=twin]');await shot('works');assert.match(await p.$eval('#info',e=>e.textContent),/Twin.*twice/);await wait(600);
  }
  assert.deepEqual(errors,[]);console.log('ground study OK');
}finally{await browser.close()}
