// Browser check for the Living tab. Pass a folder for optional snapshots.
import puppeteer from '../forestbloom-explainer/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import assert from 'node:assert/strict';
import {setTimeout as pause} from 'node:timers/promises';
import {join} from 'node:path';
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--mute-audio']});
try{
 const p=await browser.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await p.setViewport({width:1440,height:900});
 await p.goto(new URL('../../docs/explorations/forest-bloom-word-game/keycap-grid.html',import.meta.url).href+'#living');
 const shot=async name=>{if(process.argv[2])await (await p.$('#stage')).screenshot({path:join(process.argv[2],'living-'+name+'.png')})};
 const click=s=>p.$eval(s,b=>b.click()),said=()=>p.$eval('#liveSay',e=>e.textContent);
 const count=s=>p.$$eval('#stage '+s,l=>l.length);
 const tapAt=async s=>{const b=await (await p.$('#stage '+s)).boundingBox();await p.mouse.click(b.x+b.width/2,b.y+b.height/2)};
 // Every cell is drawn once: either a mark on a piece, or a switch.
 const whole=async()=>{
   const ids=await p.evaluate(()=>[...document.querySelectorAll('#stage [data-key]')].filter(n=>!n.id).map(n=>+n.dataset.key).sort((a,b)=>a-b));
   assert.deepEqual(ids,Array.from({length:36},(_,i)=>i));
 };
 assert.equal(await count('[id^=piece]'),11);await whole();
 // Each life stage in the strip has its own look.
 assert.equal(new Set(await p.$$eval('#life svg',l=>l.map(s=>s.innerHTML))).size,6);
 await click('#joinSeg button:last-child');assert.equal(await count('[id^=piece]'),24);
 await click('#joinSeg button:first-child');assert.equal(await count('[id^=piece]'),11);
 // Planting oak beside the wide oak makes it wider, closing a square.
 await tapAt('[data-key="7"]:not([id])');
 assert.match(await said(),/Oak joins\. This piece is now 4 cells wide/);await pause(350);await whole();
 await shot('planted');
 for(const body of ['cap','jelly','machine']){
   await click('[data-body='+body+']');await pause(110);await shot('press-'+body);
   assert.match(await said(),/pressed in/);
 }
 await click('#fresh');
 // Keyboard: focus lands on row 3 column 3, then moves up and presses the wide oak.
 await p.$eval('#stage',s=>{s.blur();s.focus()});await p.keyboard.press('ArrowUp');await p.keyboard.press('Enter');await pause(60);
 assert.match(await said(),/pressed/);
 for(let i=0;i<12;i++){
   await click('[data-body='+['cap','jelly','machine'][i%3]+']');
   await click('#season');await whole();
   if(i<6)await shot('season-'+i);
   // Fill two switches a season so that the board keeps changing.
   for(let k=0;k<2;k++){
     await click('#plants button:nth-child('+(1+(i*5+k)%11)+')');
     const cell=await p.evaluate(n=>{const e=[...document.querySelectorAll('#stage [data-key]:not([id])')].filter(e=>!e.closest('[id^=piece]'));return e.length?e[n%e.length].dataset.key:null},i*7+k*3);
     if(cell!==null)await tapAt('[data-key="'+cell+'"]:not([id])');
   }
   await whole();
 }
 await click('#fresh');
 const box=await (await p.$('#stage')).boundingBox();
 await p.mouse.move(box.x+200,box.y+200);await p.mouse.down();await p.mouse.move(box.x+330,box.y+150,{steps:4});await p.mouse.up();await p.mouse.move(5,5);await pause(80);
 for(const body of ['cap','jelly','machine']){
   await click('[data-body='+body+']');await pause(1100);await whole();await shot('rotated-'+body);
 }
 await click('#home');
 await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 await tapAt('#piece0');await pause(40);assert.match(await said(),/pressed/);
 for(const width of [390,360]){await p.setViewport({width,height:844});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)}
 await p.click('#hybridMode');await pause(60);assert.equal(await count('[id^=piece]'),0);
 await p.click('#livingMode');await pause(60);await whole();
 assert.deepEqual(errors,[]);
 console.log('Living: joining, planting, pressing, twelve seasons, keyboard, rotation, reduced motion and phone widths OK');
}finally{await browser.close()}
