// Browser check for a run in breach-trees.html: target, shop, end. ONLY=pay|lost|styles|shop|grounds|clay|burrow|memory|told|won|cells|phone runs one part. Pass a folder for snapshots.
import puppeteer from '../forestbloom-explainer/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {game} from './run-bot.mjs';
import {TARGETS,TURNS,PRICE,priceOf,start,endTurn} from './src/run.js';
import {GROUNDS} from './src/grounds.js';

const url=process.env.PAGE||new URL('../../docs/explorations/forest-bloom-word-game/breach-trees.html',import.meta.url).href,browsers=[];
// A run the bot wins, and what it did in the first round.
let seed=1,best;while((best=await game(seed,'breeder',TARGETS)).state!=='won')seed++;
const first=best.moves.filter(m=>m.round===1);
// What the first shop of a run offers. It does not depend on how the round was played.
const offers=s=>{let {run,deck}=start(s*1000);for(let t=0;t<TURNS[0];t++)({run,deck}=endTurn(run,deck,1e9));return run.offers};
// A game whose first shop offers this special ground, and that can pay for it.
const offered=async kind=>{for(let s=1;;s++)if(offers(s).special===kind){const g=await game(s,'breeder',TARGETS);if(g.seeds[0]>=priceOf({offers:offers(s)},'special'))return g}};
const open=async(view={width:1280,height:760},motion='reduce',use=best)=>{
  const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:20000});browsers.push(browser);
  const p=await browser.newPage(),errors=[];p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(20000);p.on('pageerror',e=>errors.push(e.message));
  await p.evaluateOnNewDocument(r=>{Math.random=()=>r},(use.seed-.5)/1e6);await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:motion}]);await p.setViewport(view);await p.goto(url);
  const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,15)))),text=q=>p.$eval(q,e=>e.hidden?'':e.textContent),count=q=>p.$$eval(q,l=>l.length);
  const at=i=>p.evaluate(i=>{const s=document.getElementById('stage'),b=s.getBoundingClientRect(),k=b.width/s.width,x=i%6,y=Math.floor(i/6);
    return[b.left+(Math.floor(s.width/2)+(x-y)*32)*k,b.top+(Math.floor((s.height-252)/2)+34+(x+y)*16+16)*k]},i);
  const press=async q=>{await p.$eval(q,e=>e.click());await settle()},tap=async i=>{await p.mouse.click(...await at(i));await settle()},key=async k=>{await p.keyboard.press(k);await settle()};
  const open=()=>p.$eval('#shop',e=>!e.hidden&&!e.classList.contains('aim')),stored=()=>p.$$eval('#store [data-id]',l=>l.map(e=>e.dataset.id)),pick=async ids=>{for(const id of ids)await press('#bar [data-id="'+id+'"] button')},score=async()=>+(await text('#total')).replaceAll(',','');
  // An offer: it, the cards for it, then it again, or the cells of a ground.
  const buy=async({what,paid,cell,to})=>{await press('#shop [data-buy='+what+']');await pick(paid);for(const i of cell===undefined?[]:[cell,to])if(i!==undefined)await tap(i);if(cell===undefined)await press('#shop [data-buy='+what+']')};
  const roles=()=>p.evaluate(()=>{const l=[...document.querySelectorAll('#row .card')],of=r=>l.filter(e=>e.dataset.role===r).map(e=>e.dataset.id);return {plant:of('plant'),paid:of('absorbed').sort((a,b)=>a-b),empty:document.querySelectorAll('.slots i:not(.full)').length,ready:document.body.classList.contains('ready')}});
  // The bot's own first round, by clicks: the tree, the cards it absorbs, the cell.
  const round=async(r=1)=>{for(let t=0;t<TURNS[r-1];t++){for(const m of use.moves.filter(m=>m.round===r&&m.turn===t)){await pick([m.id,...m.paid]);await tap(m.cell)}await press('#year')}};
  // The ground each cell tells about when it is pointed at.
  const land=async()=>{const all=[];for(let i=0;i<36;i++){await p.mouse.move(...await at(i));await settle();all.push(await text('#ground')||null)}return all};
  await settle();return {p,errors,settle,land,text,count,at,press,tap,key,open,stored,pick,buy,roles,score,round,snap:n=>process.argv[2]&&p.screenshot({path:join(process.argv[2],n+'.png')})};
};
const NOBODY={plant:[],paid:[],empty:0,ready:false};
const parts={
  // Choosing: the first card is the tree, the next ones are absorbed. Nothing goes that was not chosen.
  async pay(){
    const {p,errors,at,text,press,tap,key,pick,roles,settle,snap}=await open_(),cards=()=>p.$$eval('#row [data-id]',l=>l.map(e=>e.dataset.id));
    await press('#run');const all=await cards(),[a,b,c]=all,free=[14,15,21];assert.equal(await p.$('#cost'),null);assert.equal(await p.$('.pin'),null);
    // The first tree of a year is free: ready with one click.
    await pick([a]);assert.deepEqual(await roles(),{...NOBODY,plant:[a],ready:true});await pick([a]);assert.deepEqual(await roles(),NOBODY,'a second click lets go');
    await pick([a,b]);assert.deepEqual((await roles()).plant,[b],'nothing to pay: another tree');await tap(free[0]);assert.deepEqual(await cards(),[a,c]);assert.deepEqual(await roles(),NOBODY);
    // The second needs one card. Until it is chosen, a click on a cell plants nothing.
    await pick([a]);assert.deepEqual(await roles(),{...NOBODY,plant:[a],empty:1});assert.equal(await text('#say'),'Choose 1 more card to absorb.');await tap(free[1]);assert.deepEqual(await cards(),[a,c]);assert.deepEqual((await roles()).plant,[a]);
    // Nor does throwing the card there. It stays the tree.
    const [x,y]=await p.$eval('#row [data-id="'+a+'"] .face',e=>{const r=e.getBoundingClientRect();return [r.left+r.width*.4,r.top+r.height*.5]});await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,y-60,{steps:3});await p.mouse.move(...await at(free[1]),{steps:3});await p.mouse.up();await settle();
    assert.deepEqual(await cards(),[a,c],'thrown with an empty place');assert.deepEqual(await roles(),{...NOBODY,plant:[a],empty:1});
    await snap('pay-one');await pick([c]);assert.deepEqual(await roles(),{plant:[a],paid:[c],empty:0,ready:true});await p.mouse.move(5,400);await settle();await snap('pay-ready');
    await tap(free[1]);assert.deepEqual(await cards(),[]);
    // Undo: tree and absorbed card are back in their places, nobody is chosen.
    await press('#undo');assert.deepEqual(await cards(),[a,c]);assert.deepEqual(await roles(),NOBODY);
    // Undo with cards chosen lets go of them too.
    await pick([a,c]);await press('#undo');assert.deepEqual(await cards(),all);assert.deepEqual(await roles(),NOBODY);
    // The year ends while cards are chosen.
    await pick([a]);await tap(free[0]);await pick([b,c]);await press('#year');assert.deepEqual(await roles(),NOBODY,'a new year');assert.equal((await cards()).filter(i=>all.includes(i)).length,0);
    // Too few cards for the third tree: it says so and asks for none. The first page has two stored cards, so two are left after two trees.
    await p.reload();await settle();const [g,h,i,j,k]=await cards();await pick([g]);await tap(9);await pick([h,i]);await tap(15);await pick([j]);
    assert.equal(await text('#say'),'Only 1 card left. This tree needs 2.');await snap('pay-few');await pick([k]);assert.deepEqual(await roles(),{plant:[j],paid:[k],empty:1,ready:false});await key('Escape');assert.deepEqual(await roles(),NOBODY);
    assert.equal(await text('#age'),'1');assert.deepEqual(errors,[]);
  },
  async lost(){
    const {p,errors,text,press,key,open,count,snap}=await open_();
    assert.equal(await text('#goal'),'');await press('#run');assert.match(await text('#goal'),/Round 1 of 5/);assert.equal(await text('#aim'),'Reach '+TARGETS[0].toLocaleString('en-US'));assert.equal(await count('#hand .card'),3);assert.ok(await p.$eval('#deck',e=>e.hidden));await snap('run-start');
    assert.equal(await count('#dots i'),TURNS[0]);for(let t=1;t<TURNS[0];t++){await press('#year');assert.equal(await count('#dots .gone'),t);assert.equal(await open(),false)}
    await press('#undo');assert.equal(await count('#dots .gone'),TURNS[0]-2,'Undo gives the year back');await press('#year');await press('#year');
    assert.ok(await open());assert.match(await text('#shop'),/ends in round 1/);assert.ok((await text('#shop')).includes('0 of '+TARGETS[0].toLocaleString('en-US')));await snap('run-lost');
    // The end holds the board still.
    assert.ok(await p.$eval('#year',b=>b.disabled)&&await p.$eval('#undo',b=>b.disabled));await key('q');assert.equal(await count('[data-role]'),0);
    await press('#shop [data-do=new]');assert.equal(await open(),false);assert.match(await text('#goal'),/Round 1/);assert.equal(await text('#age'),'1');
    // Free play is as before.
    for(let t=0;t<TURNS[0];t++)await press('#year');await press('#shop [data-do=free]');assert.equal(await text('#goal'),'');assert.equal(await p.$eval('#deck',e=>e.hidden),false);for(let t=0;t<5;t++)await press('#year');assert.equal(await open(),false);assert.equal(await p.$eval('#undo',b=>b.disabled),false);assert.deepEqual(errors,[]);
  },
  // The first target gives a card style. It can be worn at once, stays after a reload, and is given once.
  async styles(){
    const {p,errors,text,press,open,count,round,snap}=await open_(),skin=()=>p.$eval('#row',e=>e.dataset.skin),face=()=>p.$eval('#store .face',e=>e.src);
    await press('#skins');assert.equal(await count('#styles button:disabled'),4);assert.match(await text('#styles'),/Reach the target of round 1.*Win a run/);await press('#wardrobe [data-close]');
    await press('#run');await round();assert.ok(await open());assert.match(await text('.prize'),/New card style\s*Frame/);await snap('run-prize');
    const hidden=await p.evaluate(()=>{const low=document.getElementById('shop').getBoundingClientRect().bottom;return [...document.querySelectorAll('#row .card button')].filter(e=>e.getBoundingClientRect().top<low).length});assert.equal(hidden,0,'no card is under the shop, also with a prize');
    const was=await face();assert.equal(await skin(),'today');await press('.prize button');assert.equal(await skin(),'frame');assert.notEqual(await face(),was);assert.ok(await p.$eval('.prize button',b=>b.disabled));
    await press('#shop [data-do=next]');await p.reload();assert.equal(await skin(),'frame','kept after a reload');
    await press('#pile');assert.equal(await count('#styles button:disabled'),3);await snap('run-styles');await press('[data-skin="0"]');assert.equal(await skin(),'today');await press('#wardrobe [data-close]');
    await press('#run');await round();assert.ok(await open());assert.equal(await count('.prize'),0,'given once');assert.deepEqual(errors,[]);
  },
  async shop(){
    const {p,errors,text,press,tap,key,open,stored,count,score,round,pick,buy,roles,snap}=await open_();
    await press('#run');await round();assert.ok(await open(),'the target is reached');assert.equal(await score(),best.totals[0],'the page scores what the bot scored');
    const start=await stored(),o=offers(best.seed);assert.equal(start.length,best.seeds[0]);assert.ok(start.length>=4,'enough cards for this check');assert.equal(await count('#hand .card'),0);await snap('run-shop');
    // Keys and looks do not touch the board.
    const age=await text('#age'),picture=await p.$eval('#stage',s=>s.toDataURL());for(const k of ['q','3','1'])await key(k);assert.equal(await count('[data-role]'),0);assert.equal(await text('#age'),age);assert.equal(await score(),best.totals[0]);assert.equal(await p.$eval('#stage',s=>s.toDataURL()),picture);assert.ok(await open());
    // Without an offer a card pays for nothing. What costs more than all cards cannot be chosen.
    await pick([start[0]]);assert.deepEqual(await roles(),NOBODY);assert.match(await text('#say'),/offer/);
    assert.deepEqual(await p.$$eval('#shop [data-buy]:disabled',l=>l.map(b=>b.dataset.buy)),['tree0','tree1','plain','special','rule'].filter(w=>priceOf({offers:o},w)>start.length));
    // An offer shows its places, the cards fill them. Another offer: the cards are free again, and nothing was paid.
    const pool=await count('#shop .who');await press('#shop [data-buy=tree1]');assert.deepEqual(await roles(),{...NOBODY,empty:2});assert.ok(await count('#shop .chosen')===1);await pick([start[1]]);assert.deepEqual(await roles(),{...NOBODY,paid:[start[1]],empty:1});await snap('run-choose');
    await press('#shop [data-buy=tree0]');assert.deepEqual(await roles(),{...NOBODY,empty:2});await pick([start[2]]);await press('#shop [data-buy=tree0]');assert.deepEqual(await roles(),NOBODY,'clicked too early it lets go');assert.deepEqual(await stored(),start);assert.equal(await count('#shop .who'),pool);
    // Paid with the cards that were chosen, not with others.
    await press('#shop [data-buy=tree0]');await pick([start[1],start[2]]);assert.deepEqual(await roles(),{plant:[],paid:[start[1],start[2]],empty:0,ready:true});await snap('run-pays');await press('#shop [data-buy=tree0]');
    assert.equal(await count('#shop .who'),pool+1);assert.deepEqual(await stored(),[start[0],...start.slice(3)]);assert.deepEqual(await roles(),NOBODY);assert.ok(await p.$eval('#shop [data-buy=tree0]',b=>b.disabled));await snap('run-bought');
    // Removing a tree: the places first, then the kind that goes.
    await press('#shop [data-buy=remove]');await press('#shop [data-cut]');assert.equal(await count('#shop .who'),pool+1,'not paid yet');const two=(await stored()).slice(0,2);await pick(two);await press('#shop [data-cut]');assert.equal(await count('#shop .who'),pool);assert.deepEqual(await stored(),start.filter(i=>i!==start[1]&&i!==start[2]&&!two.includes(i)));
    await press('#shop [data-do=next]');assert.equal(await open(),false);assert.match(await text('#goal'),/Round 2 of 5/);assert.equal(await count('#hand .card'),3);assert.equal(await count('#dots .gone'),0);assert.ok(await p.$eval('#undo',b=>b.disabled),'nothing goes back past a round');
    await press('#year');await press('#undo');assert.equal(await count('#dots .gone'),0);assert.deepEqual(errors,[]);
  },
  // The land of a run, both ground offers, picking a cell, and nothing of it left afterwards.
  async grounds(){
    const {p,errors,text,press,tap,key,open,stored,pick,round,snap,land}=await open_(),named=k=>GROUNDS[k].name+GROUNDS[k].text;
    assert.deepEqual(await land(),Array(36).fill(null),'free play has no grounds');await press('#run');
    const expected=start(best.seed*1000).land.ground.map(g=>g&&named(g.kind)),begun=await land();assert.deepEqual(begun,expected);assert.equal(begun.filter(Boolean).length,9);await snap('ground-start');
    await round();const cards=await stored(),had=cards.length,o=offers(best.seed);assert.ok(await open());
    const name=k=>k==='rich'?'Rich ground':GROUNDS[k].name;for(const k of ['plain','special'])assert.ok((await text('#shop [data-buy='+k+']')).startsWith(name(o[k])),o[k]);
    await snap('ground-shop');const fits=await p.$eval('#shop',e=>[e.scrollHeight-e.clientHeight,new Set([...e.querySelectorAll('.offer')].map(b=>b.offsetTop)).size]);assert.deepEqual(fits,[0,1],'five offers in one row, nothing to scroll');
    const what=had>=priceOf({offers:o},'special')&&o.special!=='burrow'?'special':'plain',cost=priceOf({offers:o},what);assert.ok(had>=cost,had+' cards');
    await press('#shop [data-buy='+what+']');assert.equal(await open(),false);await key('Escape');assert.ok(await open());assert.equal((await stored()).length,had,'nothing paid yet');
    await press('#shop [data-buy='+what+']');await tap(35);assert.equal(await open(),false);assert.equal((await stored()).length,had,'a cell before the cards: nothing');await pick(cards.slice(0,cost));await snap('ground-aim');
    const over=await p.evaluate(()=>{const a=document.getElementById('shop').getBoundingClientRect(),s=document.getElementById('stage'),b=s.getBoundingClientRect(),k=b.width/s.width;return [...Array(36).keys()].filter(i=>{const x=i%6,y=Math.floor(i/6),px=b.left+(Math.floor(s.width/2)+(x-y)*32)*k,py=b.top+(Math.floor((s.height-252)/2)+34+(x+y)*16+16)*k;return px>a.left&&px<a.right&&py>a.top&&py<a.bottom})});assert.deepEqual(over,[],'no cell is covered');
    await tap(35);assert.ok(await open());assert.deepEqual(await stored(),cards.slice(cost));assert.match(await text('#shop [data-buy='+what+']'),/Sold/);await press('#shop [data-do=next]');await snap('ground-laid');
    if(o[what]!=='rich'){const now=await land();assert.equal(now[35],named(o[what]));assert.deepEqual(now.slice(0,35),expected.slice(0,35),'the others stay')}
    await press('#new');assert.deepEqual(await land(),Array(36).fill(null),'a new game has none');assert.deepEqual(errors,[]);
  },
  // Clay under a standing tree: more years at once, and no lost years.
  async clay(){
    let s=1,use;for(;;s++)if(offers(s).plain==='clay'&&(use=await game(s,'breeder',TARGETS)).seeds[0]>=2)break;
    const {p,errors,at,text,press,tap,round,settle,stored,pick,snap}=await open_(undefined,undefined,use),cell=use.moves.filter(m=>m.round===1).at(-1).cell;await press('#run');await round();
    const left=async()=>{await p.mouse.move(5,5);await settle();await p.mouse.move(...await at(cell));await settle();return [+(await text('#when')).match(/(\d+) more year/)[1],await text('#lost'),await text('#news')]};
    await press('#shop [data-buy=plain]');await pick((await stored()).slice(0,PRICE.plain));const before=await left();await snap('clay-aim');await tap(cell);await press('#shop [data-do=next]');const after=await left();await snap('clay-laid');assert.deepEqual(after,[before[0]+3,before[1],before[2]]);assert.deepEqual(errors,[]);
  },
  // Burrow: two taps, refused where the cells touch, both ends show it.
  async burrow(){
    const use=await offered('burrow'),{p,errors,at,text,press,tap,key,open,round,settle,stored,pick,snap,land}=await open_(undefined,undefined,use);await press('#run');await round();const had=use.seeds[0];
    await press('#shop [data-buy=special]');await pick((await stored()).slice(0,PRICE.special));await tap(35);assert.match(await text('#shop'),/Pick the other end/);await snap('burrow-second');
    await tap(29);assert.match(await text('#say'),/already touch/);await tap(35);assert.match(await text('#shop'),/Pick a cell for Burrow/,'the first end can be taken back');await tap(35);
    await tap(0);assert.ok(await open());assert.equal((await p.$$('#store [data-id]')).length,had-3);await press('#shop [data-do=next]');
    const now=await land();for(const i of [0,35])assert.equal(now[i],GROUNDS.burrow.name+GROUNDS.burrow.text);await p.mouse.move(...await at(35));await settle();await snap('burrow-laid');assert.deepEqual(errors,[]);
  },
  // Memory: while a cell is picked, the cells say how many years were lived there. Buying it tells the years at the side.
  async memory(){
    const use=await offered('memory'),{p,errors,at,text,settle,press,tap,round,stored,pick,snap,score}=await open_(undefined,undefined,use),when=async i=>{await p.mouse.move(5,5);await settle();await p.mouse.move(...await at(i));await settle();return text('#when')},years=async i=>{await when(i);return +(await text('#ground')).match(/ (\d+) years? so far/)[1]};await press('#run');await round();
    await press('#shop [data-buy=special]');await pick((await stored()).slice(0,PRICE.slow));await snap('memory-aim');
    // Under the tree with the fewest years left. Its death adds them, Undo takes them away again, and the same move gives the same score.
    let cell,least=99;for(let i=0;i<36;i++){const n=+((await when(i)).match(/(\d+) more year/)?.[1]??99);if(n<least){least=n;cell=i}}
    await tap(cell);await press('#shop [data-do=next]');const had=await years(cell);let now=had,total,turns=0;while(now===had&&turns<4){total=await score();await press('#year');turns++;now=await years(cell)}
    assert.ok(now>had,'a tree died there within the round');await snap('memory-laid');const after=await score();await press('#undo');assert.equal(await years(cell),had);assert.equal(await score(),total);await press('#year');assert.equal(await years(cell),now);assert.equal(await score(),after);assert.deepEqual(errors,[]);
  },
  // With motion: pressed again while the last year is still told, the shop opens and no extra year is played.
  async told(){
    const {p,errors,text,at,open,score,stored}=await open_({width:1280,height:760},'no-preference'),click=q=>p.$eval(q,e=>e.click()),rest=ms=>new Promise(r=>setTimeout(r,ms));
    await click('#run');
    // A tap on a cell skips what is being told, then the card is picked and planted.
    const cell=async i=>{await p.mouse.click(...await at(i));await rest(60)};
    for(let t=0;t<TURNS[0];t++){for(const m of first.filter(m=>m.turn===t)){await cell(m.cell);for(const id of [m.id,...m.paid])await click('#bar [data-id="'+id+'"] button');await cell(m.cell)}
      await click('#year');await rest(40);if(t===TURNS[0]-1){assert.equal(await open(),false,'still telling');await click('#year')}}
    await rest(80);assert.ok(await open());assert.equal(await text('#age'),String(TURNS[0]+1));assert.equal(await score(),best.totals[0]);assert.equal((await stored()).length,best.seeds[0]);await click('#undo');await rest(40);assert.ok(await open());assert.deepEqual(errors,[]);
  },
  // A whole run by clicks: the bot's plantings and purchases give the bot's score in every round, then the win.
  async won(){
    const {p,errors,text,press,buy,open,score,round,snap}=await open_();await press('#run');
    for(let r=1;r<=5;r++){
      await round(r);assert.ok(await open());assert.equal(await score(),best.totals[r-1],'round '+r);if(r===5)break;
      if(r===4)await snap('run-late');for(const b of best.shops[r-1])await buy(b);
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
    const {p,errors,press,round,open,score,stored,pick,snap}=await open_({width:390,height:800});await press('#run');await snap('phone-run');await round();assert.ok(await open());assert.equal(await score(),best.totals[0],'every cell can be tapped');await snap('phone-shop');assert.ok(await p.$eval('#shop',e=>e.getBoundingClientRect().bottom>=[...e.querySelectorAll('.offer')].at(-1).getBoundingClientRect().bottom),'all five offers are seen without scrolling');await press('#shop [data-buy=tree0]');await pick((await stored()).slice(0,1));await snap('phone-choose');await press('#shop [data-buy=plain]');await snap('phone-land');await press('#shop [data-do=stop]');
    const wide=await p.evaluate(()=>[document.documentElement.scrollWidth,document.getElementById('shop').scrollWidth-document.getElementById('shop').clientWidth]);assert.deepEqual(wide,[390,0]);assert.deepEqual(errors,[]);
  }
};
const open_=open;
try{for(const [name,part] of Object.entries(parts))if(!process.env.ONLY||process.env.ONLY===name){const t=performance.now();await part();console.log(name,'OK',Math.round(performance.now()-t)+' ms')}}
finally{for(const b of browsers)await b.close()}
