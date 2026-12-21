// Browser smoke check for the self-contained grid. Pass a folder for optional snapshots.
import puppeteer from '../forestbloom-explainer/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import assert from 'node:assert/strict';
import {setTimeout as pause} from 'node:timers/promises';
import {join} from 'node:path';
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const p=await browser.newPage();
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 const text=id=>p.$eval('#'+id,b=>b.textContent);
 const snapshot=async name=>{
   if(process.argv[2])await p.screenshot({path:join(process.argv[2],'keypop-'+name+'.png'),fullPage:true});
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 };
 await p.setViewport({width:1440,height:900});
 await p.goto(new URL('../../docs/explorations/forest-bloom-word-game/keycap-grid.html',import.meta.url).href);
 await snapshot('desktop');
 await p.click('#abilityMode');await p.waitForSelector('#rule0');
 const count=sel=>p.$$eval('#stage '+sel,nodes=>nodes.length);
 const layers=async(front,top)=>{
   assert.equal(await count('.frontAbility'),front?15:0);
   assert.equal(await count('.topAbility'),top?15:0);
 };
 await layers(true,false);
 await snapshot('abilities');
 await p.click('#fill');
 // Check actual projected clearance from each key to the one below it.
 for(const angle of [43,68]){
   await p.$eval('#tilt',(e,n)=>{e.value=n;e.dispatchEvent(new Event('input'))},angle);
   const gap=await p.$$eval('#stage .key',ks=>{
     const boxes=ks.map(k=>k.getBoundingClientRect()).sort((a,b)=>a.top-b.top);
     return Math.min(...boxes.slice(6).map((b,i)=>b.top-boxes[i].bottom));
   });
   console.log('SA row clearance',angle,gap);
   assert.ok(gap>0);
 }
 await p.click('#home');assert.equal(await text('degrees'),'48°');
 await p.click('#trials button:nth-child(2)');await layers(false,false);
 await p.keyboard.down('Space');await layers(false,true);
 await snapshot('top');
 await p.keyboard.up('Space');await layers(false,false);
 await p.click('#reveal');await layers(false,true);
 await p.click('#trials button:nth-child(3)');await layers(true,false);
 await p.click('#reveal');await layers(true,true);
 await p.click('#key9');const first=await text('inspect');
 await p.click('#key14');assert.notEqual(await text('inspect'),first);
 await snapshot('both');
 await p.click('#fill');
 await p.click('#hybridMode');
 await p.waitForSelector('#hybrid');
 const child=()=>p.$eval('#child',b=>b.getAttribute('aria-label'));
 assert.equal(await child(),'Birch × Aspen');
 assert.equal(await p.$$eval('#stage use[href="#hybrid"]',keys=>keys.length),4);
 assert.equal(await p.$$eval('#symbols button',list=>list.length),12);
 await snapshot('hybrid');
 await p.click('#symbols button:nth-child(1)');
 await p.click('#symbols button:nth-child(6)');
 assert.equal(await child(),'Oak × Willow');
 await p.click('#symbols button:last-child');
 assert.equal(await child(),'Willow × Oak');
 for(const [id,count] of [['layout',3],['finish',3],['outline',4]]){
   const variants=new Set();
   for(let i=1;i<=count;i++){
     await p.click('#'+id+' button:nth-child('+i+')');
     variants.add(await p.$eval('#hybrid',g=>g.innerHTML));
     await pause(80);
   }
   assert.equal(variants.size,count);
 }
 await p.click('#nextShape');
 await p.click('#layout button:nth-child(2)');
 await pause(160);
 await snapshot('badge');
 await p.click('#backShape');
 await p.click('#key14');assert.match(await text('feedback'),/triggered/);
 await p.click('#plainMode');await p.waitForSelector('#cap1');
 assert.equal(await p.$eval('#outline button[aria-pressed=true]',b=>b.textContent),'Original');
 await p.click('#hybridMode');await p.waitForSelector('#hybrid');
 assert.equal(await child(),'Willow × Oak');
 await p.click('#plainMode');await p.waitForSelector('#cap1');
 assert.equal(await p.$$eval('.style',list=>list.length),10);
 assert.equal(await p.$$eval('.key',list=>list.length),36);
 await p.click('#key1');
 await p.click('#sound');
 assert.equal(await p.$eval('#sound',b=>b.getAttribute('aria-pressed')),'false');
 const geometry=new Set();
 for(let i=1;i<=10;i++){
   await p.click('.style:nth-child('+i+')');
   assert.equal(await text('name'),await p.$eval('.style[aria-pressed=true]',b=>b.textContent));
   geometry.add(await p.$eval('#cap1',g=>g.innerHTML));
   await pause(110);
 }
 assert.equal(geometry.size,10);
 await p.click('#next');assert.equal(await text('name'),'Bubble');
 await p.click('#prev');assert.equal(await text('name'),'Hex');
 await p.click('#key0');assert.match(await text('feedback'),/Bare switch/);
 await p.click('#key1');await pause(1500);
 console.log('Sparse grid',await text('feedback'));
 assert.match(await text('feedback'),/^26 keys/);
 await p.click('#fill');await p.click('#faces');
 const colors=new Set();
 for(let i=1;i<=4;i++){
   await p.click('.palette:nth-child('+i+')');
   colors.add(await p.$eval('#cap1',g=>g.innerHTML));
 }
 assert.equal(colors.size,4);
 await p.click('.palette:nth-child(2)');
 await p.click('#play');await pause(1500);
 assert.match(await text('feedback'),/^36 keys/);
 const shape=()=>p.$eval('#cap1',g=>g.innerHTML);
 const before=await shape();
 await p.mouse.move(300,340);await p.mouse.down();await p.mouse.move(340,310);await p.mouse.up();await pause(150);
 assert.notEqual(await shape(),before);
 await p.click('#home');assert.equal(await shape(),before);
 await p.$eval('#stage',element=>element.focus());await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');
 assert.match(await text('feedback'),/triggered/);
 await p.click('.style:nth-child(7)');
 await pause(200);
 await snapshot('mochi');
 await p.setViewport({width:1366,height:768});
 await p.click('.style:nth-child(2)');
 await pause(200);
 await snapshot('laptop');
 await p.click('.style:nth-child(8)');
 await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
 await pause(250);
 await snapshot('mobile');
 await p.tap('#abilityMode');await p.waitForSelector('#rule0');
 await p.tap('#trials button:nth-child(3)');await p.tap('#reveal');
 await layers(true,true);
 await snapshot('abilities-mobile');
 await p.tap('#hybridMode');await p.waitForSelector('#hybrid');
 // Switching to mobile emulation creates a fresh page.
 assert.equal(await child(),'Birch × Aspen');
 await p.tap('#layout button:nth-child(3)');
 await snapshot('hybrid-mobile');
 await p.tap('#plainMode');await p.waitForSelector('#cap1');
 await p.tap('.style:nth-child(7)');assert.equal(await text('name'),'Mochi');
 await p.setViewport({width:320,height:640,isMobile:true,hasTouch:true});
 assert.ok(await p.evaluate(()=>document.querySelector('.brand').getBoundingClientRect().right<document.querySelector('.tools').getBoundingClientRect().left));
 await snapshot('small');
 await p.tap('#hybridMode');await p.waitForSelector('#hybrid');
 await snapshot('hybrid-small');
 assert.deepEqual(errors,[]);
 console.log('10 distinct shapes, navigation, grid, chains, rotation, keyboard, touch, responsive layouts OK');
}finally{await browser.close()}
