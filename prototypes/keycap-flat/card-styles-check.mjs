// Browser check for card-styles.html: every style with every hand, nothing cut off, words open. Pass a folder for pictures of all styles.
// VIEW=390x844 for a phone, ONLY=2,5 for some styles, ROUND=2 WIN=1|6 for the second round, MOTION=1 to see that what moves in also stays.
import puppeteer from '../forestbloom-explainer/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import assert from 'node:assert/strict';
import {join} from 'node:path';
const url=new URL('../../docs/explorations/forest-bloom-word-game/card-styles.html',import.meta.url).href,[W,H]=(process.env.VIEW??'1280x760').split('x').map(Number);
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:20000});
try{
  const p=await browser.newPage(),errors=[],bad=[],wait=ms=>new Promise(r=>setTimeout(r,ms));p.on('pageerror',e=>errors.push(e.message));
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:process.env.MOTION?'no-preference':'reduce'}]);await p.setViewport({width:W,height:H});await p.goto(url);await wait(400);assert.deepEqual(errors,[]);
  const second=process.env.ROUND==='2';if(!second){await p.click('#rounds');await wait(60)}else if(process.env.WIN==='6')await p.click('#windows button:last-child');
  assert.equal(await p.$$eval('#shelf button',l=>l.length),second?5:8);
  const only=process.env.ONLY?.split(',').map(n=>n-1)??(second?[1,2,3,4]:[0,1,2,3,4,5,6,7]);
  for(const s of only){
    await p.keyboard.press(String(s+1));await wait(80);const name=await p.evaluate(()=>document.body.dataset.style);
    if(process.argv[2])await p.screenshot({path:join(process.argv[2],(second?'round2-'+(process.env.WIN??1)+'-':'style-')+(s+1)+'-'+W+'.png')});
    if(process.env.MOTION){
      await wait(700);const gone=await p.evaluate(()=>[...document.querySelectorAll('#info,#info *')].filter(e=>+getComputedStyle(e).opacity<1||e.getAnimations().some(a=>a.playState!=='finished'&&a.animationName!=='wave'&&!(a instanceof CSSTransition))).map(e=>e.className||e.tagName));
      assert.deepEqual(gone,[],name+' is all there soon');assert.equal(await p.$$eval('.spark',l=>l.length),0,name+': nothing is left in the air');continue;
    }
    // All twenty cards: the info stays between the shelf and the lower edge.
    for(let d=0;d<4;d++){for(let k=0;k<5;k++){
      await p.$eval('.card[data-at="'+k+'"]',e=>e.click());
      const out=await p.evaluate(()=>{const s=document.getElementById('stage').getBoundingClientRect(),all=[...document.querySelectorAll('#info,#info *')].map(e=>e.getBoundingClientRect()).filter(b=>b.width);return [Math.round(s.top-Math.min(...all.map(b=>b.top))),Math.round(Math.max(...all.map(b=>b.right))-innerWidth),Math.round(-Math.min(...all.map(b=>b.left))),[...document.querySelectorAll('#info p,#info dd')].filter(e=>e.scrollWidth>e.clientWidth+1).length,Math.round(Math.max(...[...document.querySelectorAll('#info>*:not(.notes)')].map(e=>e.getBoundingClientRect().bottom))-document.getElementById('info').getBoundingClientRect().bottom)]});
      if(out.some(n=>n>0))bad.push(name+' hand '+d+' card '+k+' top/right/left/wide/bottom '+out);
    }await p.$eval('#other',b=>b.click())}
  }
  await p.keyboard.press('2');await wait(60);const [x,y]=await p.$eval('#info .word',e=>{const r=e.getClientRects()[0];return[r.left+r.width/2,r.top+r.height/2]});await p.mouse.move(x,y);await wait(80);assert.ok(await p.$eval('#word',e=>!e.hidden),'a word opens');
  assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);console.log('eight card styles OK at '+W);
}finally{await browser.close()}
