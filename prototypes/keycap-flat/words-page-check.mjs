// Browser check for the words on breach-trees.html: marked in the rule, reachable by pointer, key and finger, the list opens. Pass a folder for snapshots.
import puppeteer from '../forestbloom-explainer/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import {SOLD} from './src/run.js';
import assert from 'node:assert/strict';
import {join} from 'node:path';
const url=new URL('../../docs/explorations/forest-bloom-word-game/breach-trees.html',import.meta.url).href;
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:20000});
try{
  const p=await browser.newPage(),errors=[],wait=ms=>new Promise(r=>setTimeout(r,ms)),snap=n=>process.argv[2]&&p.screenshot({path:join(process.argv[2],n+'.png')});p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(20000);p.on('pageerror',e=>errors.push(e.message));
  const mid=q=>p.$eval(q,e=>{const r=e.getClientRects()[0];return[r.left+r.width/2,r.top+r.height/2]}),shown=q=>p.$eval(q,e=>!e.hidden);
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);await p.setViewport({width:1280,height:760});await p.goto(url);await wait(300);
  // Point at a card, move up into its rule, rest on a word.
  const [cx,cy]=await mid('#hand .card');await p.mouse.move(cx,cy);await wait(120);assert.ok(await shown('#info'));
  const [wx,wy]=await mid('#info .white .word');await p.mouse.move((cx+wx)/2,(cy+wy)/2,{steps:3});await p.mouse.move(wx,wy,{steps:3});await wait(400);
  assert.ok(await shown('#info'),'the rule waits for the pointer');assert.ok(await shown('#word'));await snap('words-tip');
  await p.mouse.move(5,400);await wait(400);assert.equal(await shown('#word'),false);assert.equal(await shown('#info'),false,'and closes after it');
  // Picked: the same words at the side.
  await p.mouse.move(cx,cy);await p.mouse.down();await p.mouse.up();await wait(120);await p.focus('#card .word');assert.ok(await shown('#word'));await snap('words-side');await p.keyboard.press('Escape');assert.equal(await shown('#word'),false);
  // The list. Keys do not reach the game behind it.
  await p.click('#words');await wait(80);assert.ok(await p.$eval('#glossary',e=>e.open));assert.equal(await p.$$eval('#list dt',l=>l.length),30+6+SOLD.length,'30 words, 6 plain dirts and the special grounds of the shop');await snap('words-list');
  const look=await p.$eval('#look',e=>e.value);await p.keyboard.press('3');assert.equal(await p.$eval('#look',e=>e.value),look);await p.keyboard.press('Escape');await wait(60);assert.equal(await p.$eval('#glossary',e=>e.open),false);
  // Nothing is cut off at the side.
  assert.ok(await p.$eval('#try',e=>e.scrollWidth<=e.clientWidth&&e.getBoundingClientRect().right<=innerWidth),'the row of buttons fits');
  await p.setViewport({width:390,height:844,hasTouch:true});await wait(200);await p.touchscreen.tap(...await mid('#hand .card'));await wait(150);
  if(await p.$eval('#card',e=>e.hidden||!e.querySelector('.word').getClientRects().length)){await p.touchscreen.tap(...await mid('#hand .card'));await wait(150)}
  await p.touchscreen.tap(...await mid('#card .word'));await wait(150);assert.ok(await shown('#word'),'a finger opens a word');assert.ok(await p.$eval('#word',e=>{const b=e.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight}));await snap('words-phone');
  assert.deepEqual(errors,[]);console.log('words on the page OK');
}finally{await browser.close()}
