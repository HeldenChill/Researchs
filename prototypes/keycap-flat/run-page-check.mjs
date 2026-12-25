// Browser check for a run in breach-trees.html: target, shop, end. ONLY=lost|styles|shop|land|told|won|cells|phone runs one part. Pass a folder for snapshots.
import puppeteer from '../forestbloom-explainer/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {game} from './run-bot.mjs';
import {TARGETS} from './src/run.js';

const url=process.env.PAGE||new URL('../../docs/explorations/forest-bloom-word-game/breach-trees.html',import.meta.url).href,browsers=[];
// A run the bot wins, and what it did in the first round.
let seed=1,best;while((best=await game(seed,'breeder',TARGETS)).state!=='won')seed++;
const first=best.moves.filter(m=>m.round===1);
const open=async(view={width:1280,height:760},motion='reduce')=>{
  const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:20000});browsers.push(browser);
  const p=await browser.newPage(),errors=[];p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(20000);p.on('pageerror',e=>errors.push(e.message));
  await p.evaluateOnNewDocument(r=>{Math.random=()=>r},(seed-.5)/1e6);await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:motion}]);await p.setViewport(view);await p.goto(url);
  const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,60)))),text=q=>p.$eval(q,e=>e.hidden?'':e.textContent),count=q=>p.$$eval(q,l=>l.length);
  const at=i=>p.evaluate(i=>{const s=document.getElementById('stage'),b=s.getBoundingClientRect(),k=b.width/s.width,x=i%6,y=Math.floor(i/6);
    return[b.left+(Math.floor(s.width/2)+(x-y)*32)*k,b.top+(Math.floor((s.height-252)/2)+34+(x+y)*16+16)*k]},i);
  const press=async q=>{await p.$eval(q,e=>e.click());await settle()},tap=async i=>{await p.mouse.click(...await at(i));await settle()},key=async k=>{await p.keyboard.press(k);await settle()};
  const open=()=>p.$eval('#shop',e=>!e.hidden&&!e.classList.contains('aim')),seeds=()=>p.$$eval('#store [data-id]',l=>l.map(e=>e.dataset.id)),score=async()=>+(await text('#total')).replaceAll(',','');
  // The bot's own first round, by clicks.
  const round=async(r=1)=>{for(let t=0;t<4;t++){for(const m of best.moves.filter(m=>m.round===r&&m.turn===t)){await press('#bar [data-id="'+m.id+'"] button');await tap(m.cell)}await press('#year')}};
  await settle();return {p,errors,settle,text,count,at,press,tap,key,open,seeds,score,round,snap:n=>process.argv[2]&&p.screenshot({path:join(process.argv[2],n+'.png')})};
};
const parts={
  async lost(){
    const {p,errors,text,press,key,open,count,snap}=await open_();
    assert.equal(await text('#goal'),'');await press('#run');assert.match(await text('#goal'),/Round 1 of 5/);assert.equal(await text('#aim'),'Reach '+TARGETS[0].toLocaleString('en-US'));assert.equal(await count('#hand .card'),3);assert.ok(await p.$eval('#deck',e=>e.hidden));await snap('run-start');
    for(let t=1;t<=3;t++){await press('#year');assert.equal(await count('#dots .gone'),t);assert.equal(await open(),false)}
    await press('#undo');assert.equal(await count('#dots .gone'),2,'Undo gives the year back');await press('#year');await press('#year');
    assert.ok(await open());assert.match(await text('#shop'),/ends in round 1/);assert.match(await text('#shop'),/0 of 80/);await snap('run-lost');
    // The end holds the board still.
    assert.ok(await p.$eval('#year',b=>b.disabled)&&await p.$eval('#undo',b=>b.disabled));await key('q');assert.equal(await count('.picked'),0);
    await press('#shop [data-do=new]');assert.equal(await open(),false);assert.match(await text('#goal'),/Round 1/);assert.equal(await text('#age'),'1');
    // Free play is as before.
    for(let t=0;t<4;t++)await press('#year');await press('#shop [data-do=free]');assert.equal(await text('#goal'),'');assert.equal(await p.$eval('#deck',e=>e.hidden),false);for(let t=0;t<5;t++)await press('#year');assert.equal(await open(),false);assert.equal(await p.$eval('#undo',b=>b.disabled),false);assert.deepEqual(errors,[]);
  },
  // The first target gives a card style. It can be worn at once, stays after a reload, and is given once.
  async styles(){
    const {p,errors,text,press,open,count,round,snap}=await open_(),skin=()=>p.$eval('#row',e=>e.dataset.skin),face=()=>p.$eval('#store .face',e=>e.src);
    await press('#skins');assert.equal(await count('#styles button:disabled'),4);assert.match(await text('#styles'),/Reach the target of round 1.*Win a run/);await press('#wardrobe [data-close]');
    await press('#run');await round();assert.ok(await open());assert.match(await text('.prize'),/New card style\s*Frame/);await snap('run-prize');
    const was=await face();assert.equal(await skin(),'today');await press('.prize button');assert.equal(await skin(),'frame');assert.notEqual(await face(),was);assert.ok(await p.$eval('.prize button',b=>b.disabled));
    await press('#shop [data-do=next]');await p.reload();assert.equal(await skin(),'frame','kept after a reload');
    await press('#pile');assert.equal(await count('#styles button:disabled'),3);await snap('run-styles');await press('[data-skin="0"]');assert.equal(await skin(),'today');await press('#wardrobe [data-close]');
    await press('#run');await round();assert.ok(await open());assert.equal(await count('.prize'),0,'given once');assert.deepEqual(errors,[]);
  },
  async shop(){
    const {p,errors,text,press,tap,key,open,seeds,count,score,round,snap}=await open_();
    await press('#run');await round();assert.ok(await open(),'the target is reached');assert.equal(await score(),best.totals[0],'the page scores what the bot scored');
    const start=await seeds();assert.equal(start.length,best.seeds[0]);assert.equal(await count('#hand .card'),0);await snap('run-shop');
    // Keys and looks do not touch the board.
    const age=await text('#age'),picture=await p.$eval('#stage',s=>s.toDataURL());for(const k of ['q','3','1'])await key(k);assert.equal(await count('.picked'),0);assert.equal(await text('#age'),age);assert.equal(await score(),best.totals[0]);assert.equal(await p.$eval('#stage',s=>s.toDataURL()),picture);assert.ok(await open());
    // A pinned seed does not pay. All pinned: nothing can be bought.
    for(const id of start)await press('#store [data-id="'+id+'"] .pin');assert.equal(await count('#shop [data-buy]:not(:disabled)'),0);
    for(const id of start.slice(1))await press('#store [data-id="'+id+'"] .pin');
    const pool=await count('#shop .who');await press('#shop [data-buy=tree0]');assert.equal(await count('#shop .who'),pool+1);assert.deepEqual(await seeds(),[start[0],...start.slice(3)]);assert.ok(await p.$eval('#shop [data-buy=tree0]',b=>b.disabled));await snap('run-bought');
    await press('#shop [data-do=next]');assert.equal(await open(),false);assert.match(await text('#goal'),/Round 2 of 5/);assert.equal(await count('#hand .card'),3);assert.equal(await count('#dots .gone'),0);assert.ok(await p.$eval('#undo',b=>b.disabled),'nothing goes back past a round');
    await press('#year');await press('#undo');assert.equal(await count('#dots .gone'),0);assert.deepEqual(errors,[]);
  },
  // Rich ground, on a fresh shop: Escape goes back, a tap makes the cell rich, once.
  async land(){
    const {p,errors,text,press,tap,key,open,seeds,round,snap,count}=await open_();
    await press('#run');await round();const had=(await seeds()).length;assert.ok(had>=3);
    await press('#shop [data-buy=land]');assert.equal(await open(),false);await key('Escape');assert.ok(await open());assert.equal((await seeds()).length,had,'nothing paid yet');
    await press('#shop [data-buy=land]');await snap('run-land');
    const over=await p.evaluate(()=>{const a=document.getElementById('shop').getBoundingClientRect(),s=document.getElementById('stage'),b=s.getBoundingClientRect(),k=b.width/s.width;return [...Array(36).keys()].filter(i=>{const x=i%6,y=Math.floor(i/6),px=b.left+(Math.floor(s.width/2)+(x-y)*32)*k,py=b.top+(Math.floor((s.height-252)/2)+34+(x+y)*16+16)*k;return px>a.left&&px<a.right&&py>a.top&&py<a.bottom})});assert.deepEqual(over,[],'no cell is covered');await tap(20);assert.ok(await open());assert.equal((await seeds()).length,had-3);assert.match(await p.$eval('#shop [data-buy=land]',b=>b.textContent),/Sold/);
    await press('#shop [data-do=next]');await p.focus('#stage');for(const k of ['ArrowDown','ArrowUp'])await key(k);
    await p.mouse.click(5,5);const soil=await p.evaluate(()=>document.getElementById('say').textContent);assert.ok(soil);
    // Cell 20 is x 2, y 3. The focus starts at x 2, y 2.
    await p.focus('#stage');await key('ArrowDown');assert.match(await text('#say'),/\+1(\.\d+)?×/);assert.deepEqual(errors,[]);
  },
  // With motion: pressed again while the last year is still told, the shop opens and no fifth year is played.
  async told(){
    const {p,errors,text,at,open,score,seeds}=await open_({width:1280,height:760},'no-preference'),click=q=>p.$eval(q,e=>e.click()),rest=ms=>new Promise(r=>setTimeout(r,ms));
    await click('#run');
    // A tap on a cell skips what is being told, then the card is picked and planted.
    const cell=async i=>{await p.mouse.click(...await at(i));await rest(60)};
    for(let t=0;t<4;t++){for(const m of first.filter(m=>m.turn===t)){await cell(m.cell);await click('#bar [data-id="'+m.id+'"] button');await cell(m.cell)}
      await click('#year');await rest(40);if(t===3){assert.equal(await open(),false,'still telling');await click('#year')}}
    await rest(80);assert.ok(await open());assert.equal(await text('#age'),'5');assert.equal(await score(),best.totals[0]);assert.equal((await seeds()).length,best.seeds[0]);await click('#undo');await rest(40);assert.ok(await open());assert.deepEqual(errors,[]);
  },
  // A whole run by clicks: the bot's plantings and purchases give the bot's score in every round, then the win.
  async won(){
    const {p,errors,text,press,tap,open,score,round,snap,count}=await open_();await press('#run');
    for(let r=1;r<=5;r++){
      await round(r);assert.ok(await open());assert.equal(await score(),best.totals[r-1],'round '+r);if(r===5)break;
      if(r===4)await snap('run-late');for(const {what,cell} of best.shops[r-1]){await press('#shop [data-buy='+what+']');if(what==='land')await tap(cell)}
      await press('#shop [data-do=next]');
    }
    assert.match(await text('#shop'),/You won the run/);await snap('run-won');await press('#shop [data-do=new]');assert.match(await text('#goal'),/Round 1/);assert.deepEqual(errors,[]);
  },
  // In a run every cell can be tapped, also in small windows.
  async cells(){
    for(const [width,height] of [[800,600],[390,800],[1280,650],[1366,650]]){
      const {p,at,press,errors,snap}=await open_({width,height});await press('#run');await snap('cells-'+width);const bad=[];
      for(let i=0;i<36;i++){const [x,y]=await at(i);if(await p.evaluate((x,y)=>document.elementFromPoint(x,y)?.id!=='stage',x,y))bad.push(i)}
      assert.deepEqual(bad,[],width+' x '+height);assert.deepEqual(errors,[]);await browsers.pop().close();
    }
  },
  async phone(){
    const {p,errors,press,round,open,score,snap}=await open_({width:390,height:800});await press('#run');await snap('phone-run');await round();assert.ok(await open());assert.equal(await score(),best.totals[0],'every cell can be tapped');await snap('phone-shop');await press('#shop [data-buy=land]');await snap('phone-land');await press('#shop [data-do=stop]');
    const wide=await p.evaluate(()=>[document.documentElement.scrollWidth,document.getElementById('shop').scrollWidth-document.getElementById('shop').clientWidth]);assert.deepEqual(wide,[390,0]);assert.deepEqual(errors,[]);
  }
};
const open_=open;
try{for(const [name,part] of Object.entries(parts))if(!process.env.ONLY||process.env.ONLY===name){const t=performance.now();await part();console.log(name,'OK',Math.round(performance.now()-t)+' ms')}}
finally{for(const b of browsers)await b.close()}
