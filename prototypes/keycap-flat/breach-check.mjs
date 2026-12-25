// Browser check for breach-trees.html, a few seconds. Pass a folder for snapshots.
import puppeteer from '../forestbloom-explainer/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {START,pure,plant,year,laterMates,KINDS} from './src/forest.js';
import {story} from './src/tally.js';
import './tally-check.mjs';

const url=process.env.PAGE||new URL('../../docs/explorations/forest-bloom-word-game/breach-trees.html',import.meta.url).href,alive=b=>b.filter(c=>c&&!c.dead).length,{board:start,soil}=START;
const browsers=[];
// One browser per part: a tab in the background never draws, so two parts in one browser would wait forever.
const open=async (view,motion='reduce')=>{
  const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:15000});browsers.push(browser);
  const p=await browser.newPage(),errors=[];p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.message));
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:motion}]);await p.setViewport(view);await p.goto(url);if(process.env.VIEW)await p.select('#view',process.env.VIEW);
  const text=id=>p.$eval('#'+id,e=>e.hidden?'':e.textContent),settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,60))));
  // Middle of cell i on screen. Same numbers as fit() in breach.js.
  const at=i=>p.evaluate(i=>{const s=document.getElementById('stage'),b=s.getBoundingClientRect(),k=b.width/s.width,x=i%6,y=Math.floor(i/6);
    return[b.left+(Math.floor(s.width/2)+(x-y)*32)*k,b.top+(Math.floor((s.height-252)/2)+34+(x+y)*16+16)*k]},i);
  const list=()=>p.$$eval('#story li',l=>l.map(e=>e.children[1].textContent+' '+e.children[2].textContent)),snap=n=>process.argv[2]&&p.screenshot({path:join(process.argv[2],n+'.png')});
  await p.click('#deck button:nth-child(2)'); // free picking, the cards have their own check
  await settle();return {p,errors,text,settle,at,snap,list,picture:()=>p.$eval('#stage',s=>s.toDataURL())};
};
// Worked out by hand: both Lindens breed, Cypress in cell 14 counts 67.5 for each of them, Aspen in cell 31 collects everything.
const TOLD=['1 Cypress +68','Linden 1× +0.25 good dirt +0.5 Birch +0.5 Birch ','68 × 2.25 = 154','1 Cypress +68','Linden 1× +0.25 good dirt ','68 × 1.25 = 85',
  '2 Maples +233','3 Yews +202','2 Lindens +239','1 Sequoia +105','2 Figs +102','2 Hawthorns +55','Aspen 1× +0.5 rich dirt +0.5 Birch +0.5 Birch ','936 × 2.5 = 2,341','Fig strangled Cypress −2 years','Fig strangled Maple −2 years','Cypress × Linden: a seed for the store ','Linden × Cypress: a seed for the store '];
const mouse=async()=>{
  const {p,errors,text,settle,at,snap,list,picture}=await open({width:1280,height:760}),first=await picture();await snap('breach-open');
  const go=async i=>{await p.mouse.move(...await at(i));await settle()};
  await go(21);assert.equal(await text('name'),'Fig');assert.equal(await text('sign'),'Takes 2 years from the Cypress. 1 cell counts for points');await snap('breach-fig');
  await go(7);assert.equal(await text('name'),'Oak');assert.match(await text('when'),/^Sprout, 12 more years to live\. Acts in 2 years\. Dry dirt\.$/);await snap('breach-behind');
  await go(25);assert.equal(await text('name'),'Walnut');
  // It will breed with the Aspen beside it at the year's end: the panel shows both children. A tree that will not breed shows none.
  const kids=()=>p.$$eval('#kids .kid',l=>l.map(e=>e.title));assert.deepEqual(await kids(),['Walnut','Aspen']);assert.match(await text('kids'),/^One of these/);await snap('breach-kids');
  assert.match(await text('kids'),/The birth costs it [0-9.]+ years?, the Aspen [0-9.]+\./);
  await go(14);assert.deepEqual(await kids(),['Linden × Cypress','Cypress × Linden']);assert.match(await text('kids'),/^2 seeds, each one of theseEach birth costs it 1\.2 years, 2\.4 in all\./);await go(27);assert.deepEqual(await kids(),[]);await go(2);assert.deepEqual(await kids(),[]);await go(25);
  assert.match(await text('when'),/Rich dirt, \+0\.5×\.$/);await go(2);assert.equal(await text('name'),'Dead Linden');assert.match(await text('does'),/^It lived 6 years\./);
  await p.click('#trees button:nth-child(2)');await go(32);assert.match(await text('when'),/^Tap to plant/);await snap('breach-plan');
  // A card aimed at a cell: which neighbors it could have children with once grown.
  await p.click('#trees button:nth-child('+(KINDS.findIndex(k=>k.name==='Maple')+1)+')');await go(32);const later=laterMates(Object.assign([...start],{32:{...pure(KINDS.findIndex(k=>k.name==='Maple')),age:0,worn:0}}),32);assert.equal(await text('later')!=='',later.length>0);if(later.length)assert.match(await text('later'),/^Later children with .+, first in [0-9]+ years?\. Each birth costs it 1 year\.$/);await p.click('#trees button:nth-child(2)');await go(32);
  await p.mouse.click(...await at(32));await settle();
  assert.equal(await text('say'),'Birch planted. Aspen woke 18 trees: +2,341.');
  assert.deepEqual(await list(),TOLD);assert.equal(await text('total'),'2,341');
  // Who lost years, in words.
  const news=()=>p.$$eval('#news li',l=>l.map(e=>e.textContent));
  assert.ok((await news()).includes('Strangler Fig strangled Cypress and Maple: −2 years each.')||(await news()).includes('Fig strangled Cypress and Maple: −2 years each.'),(await news()).join('|'));await snap('breach-told');
  await p.click('#undo');await p.mouse.move(3,400);await settle();assert.equal(await picture(),first,'undo brings the first board back');assert.equal(await text('total'),'0');assert.deepEqual(await list(),[]);assert.deepEqual(await news(),[]);
  await p.click('#year');await settle();
  assert.equal(await text('say'),'One year later. +586. No tree died.');await snap('breach-year');
  // Twelve years more, each as the simulator plays it: points, deaths, one line for each strangled or woken-to-death tree, one for all that died of age.
  let {board,soil:ground}=year(start,soil,1).steps.at(-1),killed=0;
  for(let n=2;n<14;n++){
    const r=year(board,ground,n),points=r.steps.reduce((a,s)=>a+Math.round(s.gained),0),lost=r.steps.flatMap(s=>s.deaths),last=r.steps.at(-1),gone=alive(board)-alive(last.board),many=k=>k+(k===1?' tree':' trees');await p.click('#year');
    assert.equal(await text('say'),'One year later. '+(points?'+'+points.toLocaleString('en-US')+'. ':'No points. ')+(gone?many(gone)+' died.':'No tree died.'),'year '+n);
    const named=lost.filter(d=>d.how!=='age').length;killed+=named;assert.equal((await list()).filter(l=>/ to death|last year|old age|lost years/.test(l)).length,named+r.steps.filter(s=>s.deaths.some(d=>d.how==='age')).length);({board,soil:ground}=last);
  }
  assert.ok(killed>1);for(let n=0;n<13;n++)await p.click('#undo');
  await p.mouse.move(3,400);await settle();assert.equal(await picture(),first,'13 years and back');
  await p.focus('#stage');await p.keyboard.press('ArrowUp');await settle();assert.match(await text('say'),/Linden/);
  assert.deepEqual(errors,[]);
};
// With motion: the list grows step by step, a tap on the board only skips, and the end is the same as without motion.
const moving=async()=>{
  const {p,errors,text,settle,at,list}=await open({width:1280,height:760},'no-preference');
  // Look 9 has the list. Every state of it, as the player sees it grow.
  await p.select('#look','8');await p.mouse.click(...await at(2));await p.click('#undo');await settle();assert.deepEqual(await list(),[]);
  await p.evaluate(()=>{const s=document.querySelector('#story');window.seen=[];new MutationObserver(()=>seen.push([...s.children].map(e=>e.children[1].textContent+' '+e.children[2].textContent).join('|')+'|'+document.querySelector('#total').textContent)).observe(s,{childList:true,subtree:true,characterData:true})});
  await p.click('#trees button:nth-child(2)');await p.mouse.click(...await at(32));
  await p.waitForFunction(()=>seen.some(l=>l.includes('1× +0.5 rich dirt')));
  const seen=await p.evaluate(()=>seen),sums=[...new Set(seen.map(l=>l.match(/Together ([\d,]+)/)?.[1]).filter(Boolean))];
  // The sums a player sees are the running sums of the told beats.
  const board=[...start];board[32]={...pure(1),age:0,worn:0};const told=story(plant(start,soil,32,pure(1),1).steps[0],board).filter(b=>b.type==='pay').flatMap(b=>{let n=b.sum-b.add;return b.cells.map(c=>String(n+=c.n))});
  assert.deepEqual(sums,[...new Set(told)],'the sum grows tree by tree');assert.deepEqual(told.slice(-3),['881','916','936']);
  assert.ok(seen.some(l=>l.includes('2 Maples +233|3 Yews +202|Together 435|0')),'kind by kind');assert.ok(!seen.join().includes('2,341'),'the result is not told early');
  await p.mouse.click(...await at(2));await settle();assert.deepEqual(await list(),TOLD);assert.equal(await text('total'),'2,341');
  await p.click('#undo');await settle();assert.equal(await p.$eval('#undo',b=>b.disabled),true,'the tap planted nothing');
  // An animated telling in a look without words, to its end: then the words about lost years stand there.
  await p.select('#look','0');await p.waitForFunction(()=>document.querySelector('#say').textContent.startsWith('Birch planted'),{timeout:25000,polling:500});
  assert.ok((await p.$$('#news li')).length>=2,'the words come after an animated telling');assert.equal(await text('best'),'2,341');assert.deepEqual(errors,[]);
};
const phone=async()=>{
  const {p,errors,text,settle,at,snap}=await open({width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true});
  const tap=async i=>{await p.touchscreen.tap(...await at(i));await settle()};
  await tap(20);assert.match(await text('when'),/^Tap to plant/);assert.equal(await p.$eval('#undo',b=>b.disabled),true,'the first tap only shows');await snap('breach-phone');
  await tap(20);assert.equal(await p.$eval('#undo',b=>b.disabled),false,'the second tap plants');
  await p.$eval('#total',e=>{e.textContent='88,888'});await snap('breach-phone-score');
  assert.ok(await p.evaluate(()=>{const b=id=>document.getElementById(id).getBoundingClientRect();return b('turn').bottom<=b('try').top&&b('try').bottom<=b('say').top&&b('total').right<=innerWidth}),'a long score stays clear of the hint');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
};
// A year played to its end leaves the same board as a skipped one. It is heard, and silent with the sound off.
const whole=async()=>{
  const {p,errors,text,at,picture}=await open({width:1280,height:760},'no-preference'),rest=()=>new Promise(r=>setTimeout(r,1700));
  await p.evaluate(()=>{window.tones=0;const make=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){tones++;return make.call(this)}});
  const tones=()=>p.evaluate(()=>tones),still=async()=>{await p.mouse.move(3,400);await rest();return picture()};
  await p.click('#year');await p.waitForFunction(()=>document.querySelector('#say').textContent.startsWith('One year later'));
  const played=await still(),heard=await tones();assert.ok(heard>40,'heard '+heard);assert.equal(await text('total'),'586');
  await p.click('#undo');await p.click('#sound');const before=await tones();await p.click('#year');await new Promise(r=>setTimeout(r,1200));
  await p.mouse.click(...await at(2));assert.equal(await still(),played,'skipping ends on the same picture');assert.equal(await text('total'),'586');
  assert.equal(await tones(),before,'silent with the sound off');assert.deepEqual(errors,[]);
};
// Every look: choosing one replays the same move, also in the middle of another look, and ends on the same board and score. No words in 1 to 8.
const looks=async (keys,years)=>{
  const {p,errors,text,at,list,picture}=await open({width:1280,height:760},'no-preference'),rest=ms=>new Promise(r=>setTimeout(r,ms));let same;
  if(years){await p.select('#look','8');await p.mouse.click(...await at(2));await p.click('#undo');await p.click('#year');await rest(100)}
  for(const k of keys){
    await p.keyboard.press(String(k));assert.equal(await p.$eval('#look',e=>+e.value+1),k);await rest(500+k*130);
    assert.equal(await text('say'),'Tap the board to skip.');if(k<9)assert.deepEqual(await list(),[]);
    if(k%3===0){await p.click('#again');await rest(150)}
    await p.mouse.click(...await at(2));await p.mouse.move(3,400);await rest(650);assert.equal(await text('total'),years?'586':'2,341','look '+k);
    const now=await picture();same??=now;assert.equal(now,same,'look '+k+' ends on another board');
  }
  await p.click('#undo');assert.equal(await text('total'),'0');assert.equal(await p.$eval('#undo',b=>b.disabled),true,'replays are not extra moves');assert.deepEqual(errors,[]);
};
// Rising tiles, on a clock that moves 16 ms per picture: cell 31 is the Aspen that collects.
const rising=async()=>{
  const {p,errors}=await open({width:1280,height:760},'no-preference');
  await p.evaluateOnNewDocument(()=>{let t=1000,q=[];performance.now=()=>t;window.requestAnimationFrame=f=>q.push(f);window.step=()=>{t+=16;const r=q;q=[];for(const f of r)f(t)};
    const make=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,a){return make.call(this,k,k==='2d'?{willReadFrequently:true}:a)}});
  await p.reload();await p.waitForFunction(()=>document.getElementById('stage').width>300,{polling:50});if(process.env.VIEW)await p.select('#view',process.env.VIEW);
  await p.evaluate(()=>{
    for(let k=0;k<5;k++)step();
    const s=document.getElementById('stage'),g=s.getContext('2d'),x=Math.floor(s.width/2)-32-4*32,y=Math.floor((s.height-252)/2)+34+6*16;
    const read=()=>{const d=g.getImageData(x,0,64,y+40).data,at=(a,b)=>[...d.slice((b*64+a)*4,(b*64+a)*4+3)],light=(a,b)=>at(a,b).reduce((m,n)=>m+n,0);
      // The gold edge near the left corner, also while the board shakes or is dimmed for the payout.
      const gold=(a,b)=>{const [r,g,l]=at(a,b);return r>70&&Math.abs(g/r-.82)<.05&&Math.abs(l/r-.24)<.09};
      let up=0;for(let k=Math.max(0,y-76);k<y+8&&!up;k++)for(let a=3;a<13;a++)if(gold(a,k)&&gold(a+1,k)){up=y+10-k;break}
      const still=up&&[-3,-2].some(k=>at(6,y+13-up+k+3).join()==='255,210,62'); // not shaken, not dimmed
      return {up,still,foot:at(18,y+28).join(),left:up>24?light(10,y-up+34):0,right:up>24?light(53,y-up+34):0}};
    const foot=read().foot;document.dispatchEvent(new KeyboardEvent('keydown',{key:'2'}));
    window.film=n=>Array.from({length:n},()=>{step();const r=read();return {...r,foot:r.foot===foot}});
  });
  const f=[];for(let k=0;k<8;k++)f.push(...await p.evaluate(()=>film(100)));
  const up=f.filter(x=>x.up>8),flat=up.filter(x=>x.still),tall=flat.filter(x=>x.left),top=Math.max(...f.map(x=>x.up)),share=(list,ok)=>Math.round(100*list.filter(ok).length/list.length),fall=Math.max(...f.slice(1).map((x,k)=>f[k].up-Math.max(x.up,...f.slice(k+2,k+5).map(z=>z.up)))); // a bounce or a spark may hide the edge for a moment
  const seen=`top ${top}, ${up.length} pictures, ${flat.length} of them still: inside its cell ${share(flat,x=>x.foot)}%, left side lighter ${share(tall,x=>x.left>x.right+20)}%, biggest drop in one picture ${fall}`;
  if(process.env.SEEN)console.log('Rising tiles:',seen);
  assert.ok(top>40&&up.length>60,seen);assert.ok(flat.length>30&&share(flat,x=>x.foot)>70,seen);assert.ok(share(tall,x=>x.left>x.right+20)>70,seen);assert.ok(fall<26,seen);assert.deepEqual(errors,[]);
};
// A new game: empty board, dry ground, three cards, no seeds. Then a year with very many births, and very large numbers.
const fresh=async()=>{
  const {p,errors,text,settle,at,snap}=await open({width:1280,height:760}),hand=()=>p.$$eval('#hand button',l=>l.map(e=>e.getAttribute('aria-label')).join()),off=id=>p.$eval('#'+id,b=>b.disabled);
  await p.click('#year');await p.click('#new');await settle();
  assert.deepEqual([await text('age'),await text('total'),await text('best'),await off('undo'),await off('again')],['1','0','0',true,true]);assert.equal(await p.$$eval('#hand .card',l=>l.length),3);assert.equal(await p.$$eval('#store .card',l=>l.length),0);assert.match(await text('cost'),/Free/);assert.equal((await p.$$('#story li')).length,0);
  await p.click('#deck button');for(let i=0;i<36;i++){await p.mouse.move(...await at(i));await settle();assert.equal(await text('name')+' '+await text('when'),'Free cell Dry dirt.','cell '+i)}await snap('breach-new');
  const hands=new Set();for(let k=0;k<4;k++){await p.click('#new');await settle();hands.add(await hand())}assert.ok(hands.size>1,'every new game is dealt anew');
  await p.click('#year');assert.equal(await text('say'),'One year later. No points. No tree died.');await p.click('#undo');assert.equal(await off('undo'),true);
  // 36 Lindens breed in their second year. All their seeds are told in two seconds.
  await p.click('#deck button:nth-child(2)');await p.click('#trees button:nth-child(4)');for(let i=0;i<36;i++)await p.mouse.click(...await at(i));await p.click('#year');await p.click('#deck button');await settle();
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}]);
  await p.evaluate(()=>{window.log=[];const look=()=>{log.push([performance.now(),document.querySelectorAll('.coming').length]);if(!document.getElementById('say').textContent.startsWith('One year'))requestAnimationFrame(look)};document.getElementById('year').click();requestAnimationFrame(look)});
  await p.waitForFunction(()=>document.getElementById('say').textContent.startsWith('One year'),{timeout:12000});const log=await p.evaluate(()=>log),most=Math.max(...log.map(l=>l[1])),took=log.find((l,k)=>k&&!l[1]&&log[k-1][1])[0]-log[0][0];
  assert.ok(most>=23,'many births: '+most);assert.ok(took<2300,most+' births told in '+Math.round(took)+' ms');await snap('breach-many');assert.deepEqual(errors,[]);
  await large(p,{width:1280,height:760},snap);
};
// Births in two groups: three that trees force, then one side by side. From the first pair leaning together to the last seed at home: two seconds.
const births=async()=>{
  const {p,errors,settle,at}=await open({width:1280,height:760}),{board,soil}=plant(start,START.soil,20,pure(3),1).steps.at(-1);
  assert.deepEqual(year(board,soil,2).steps.map(s=>[s.births.filter(b=>b.forced).length,s.births.filter(b=>!b.forced).length]),[[3,1]]);
  await p.click('#trees button:nth-child(4)');await p.mouse.click(...await at(20));await p.click('#deck button');await p.select('#look','8');await settle();
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}]);
  const took=await p.evaluate(()=>new Promise(done=>{let from=0,to=0;const look=()=>{const now=performance.now();if(!from&&document.getElementById('story').textContent.includes('a seed for the store'))from=now;if(document.querySelector('.coming'))to=0;else if(from)to||=now;document.getElementById('say').textContent.startsWith('One year')?done(to-from):requestAnimationFrame(look)};document.getElementById('year').click();requestAnimationFrame(look)}));
  assert.ok(took>1500&&took<2080,'4 births in two groups told in '+Math.round(took)+' ms');assert.deepEqual(errors,[]);
};
// 4,369,884 points: no plate or button lies on another, and nothing hangs out of the window.
const large=async(p,view,snap)=>{
  const bad=await p.evaluate(async()=>{for(const id of ['total','best'])document.getElementById(id).textContent='4,369,884';document.getElementById('age').textContent='148';await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,60)));
    const l=[...document.querySelectorAll('#turn>button,#plates p,#cost,#try>*,#set select,#deck,#sight>*')].filter(e=>e.offsetWidth).map(e=>[e.id||e.textContent,e.getBoundingClientRect()]),out=[];
    for(const [n,a] of l){if(a.left<0||a.right>innerWidth+.5)out.push(n+' hangs out');for(const [m,b] of l)if(n<m&&Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)out.push(n+' on '+m)}
    for(const e of document.querySelectorAll('#plates p'))if(e.scrollWidth>e.clientWidth)out.push(e.textContent+' is cut');
    if(document.documentElement.scrollWidth>innerWidth)out.push('page too wide');return out});await snap('breach-large-'+view.width);assert.deepEqual(bad,[]);
};
const small=async()=>{const view={width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true},{p,errors,settle,snap}=await open(view);await p.click('#new');await settle();await large(p,view,snap);assert.deepEqual(errors,[])};
const parts={mouse,rising,moving,phone,whole,fresh,births,small,'looks 1 2 3 4 9':()=>looks([1,2,3,4,9]),'looks 5 to 8':()=>looks([5,6,7,8]),'looks on a year':()=>looks([8,2,4,5,1],true)};
for(const [name,part] of Object.entries(parts)){
  if(process.env.ONLY&&!name.startsWith(process.env.ONLY))continue;
  try{await part();console.log('OK  ',name)}catch(e){process.exitCode=1;console.log('FAIL',name,String(e.message).replace(/data:image[^'"]+/g,'…').slice(0,300))}
  finally{while(browsers.length)await browsers.pop().close()}
}
