// Browser check for breach-trees.html, a few seconds. Pass a folder for snapshots.
import puppeteer from '../forestbloom-explainer/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {start,soil} from './scoring-check.mjs';
import {year,plant} from './src/scoring.js';
import './tally-check.mjs';

const url=process.env.PAGE||new URL('../../docs/explorations/forest-bloom-word-game/breach-trees.html',import.meta.url).href,alive=b=>b.filter(c=>c&&!c.dead).length;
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
const TOLD=['4 Oaks +180','3 Yews +225','3 Figs +78','2 Hawthorns +58','Aspen 1× +0.5 rich dirt +0.5 Birch +0.5 Birch ','541 × 2.5 = 1,353'];
const mouse=async()=>{
  const {p,errors,text,settle,at,snap,list,picture}=await open({width:1280,height:760}),first=await picture();await snap('breach-open');
  const go=async i=>{await p.mouse.move(...await at(i));await settle()};
  await go(27);assert.equal(await text('name'),'Fig');assert.equal(await text('sign'),'One of these 3 dies');await snap('breach-fig');
  await go(7);assert.equal(await text('name'),'Oak');assert.match(await text('when'),/^Sprout\. Acts in 2 years\. Dry dirt\.$/);await snap('breach-behind');
  await go(25);assert.equal(await text('name'),'Willow × Aspen');
  await p.click('#trees button:nth-child(2)');await go(32);assert.match(await text('when'),/^Tap to plant/);await snap('breach-plan');
  await p.mouse.click(...await at(32));await settle();
  assert.equal(await text('say'),`Birch planted. Aspen woke ${plant(start,soil,32,1,1).steps[0].fires.length-1} trees: +1,353.`);
  assert.deepEqual((await list()).slice(0,6),TOLD);assert.equal(await text('total'),'1,353');
  await p.click('#undo');await p.mouse.move(3,400);await settle();assert.equal(await picture(),first,'undo brings the first board back');assert.equal(await text('total'),'0');assert.deepEqual(await list(),[]);
  await p.click('#year');await settle();
  // Fig picks at random by seed, so the page and this check use the same seed: one step taken.
  assert.equal(await text('say'),`One year later. +298. ${alive(start)-alive(year(start,soil,1).steps.at(-1).board)} trees died.`);await snap('breach-year');
  // One line for every kill and blight, one for all that died of age.
  assert.equal((await list()).filter(l=>/killed|old age/.test(l)).length,6);
  for(let n=0;n<12;n++)await p.click('#year');for(let n=0;n<13;n++)await p.click('#undo');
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
  assert.deepEqual(sums,['30','80','120','180','248','338','405','418','453','483','526','541'],'the sum grows tree by tree');
  assert.ok(seen.includes('4 Oaks +180|3 Yews +225|Together 405|0'));assert.ok(!seen.join().includes('1,353'),'the result is not told early');
  await p.mouse.click(...await at(2));await settle();assert.deepEqual((await list()).slice(0,6),TOLD);assert.equal(await text('total'),'1,353');
  await p.click('#undo');await settle();assert.equal(await p.$eval('#undo',b=>b.disabled),true,'the tap planted nothing');assert.deepEqual(errors,[]);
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
  const played=await still(),heard=await tones();assert.ok(heard>40,'heard '+heard);assert.equal(await text('total'),'298');
  await p.click('#undo');await p.click('#sound');const before=await tones();await p.click('#year');await new Promise(r=>setTimeout(r,1200));
  await p.mouse.click(...await at(2));assert.equal(await still(),played,'skipping ends on the same picture');assert.equal(await text('total'),'298');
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
    await p.mouse.click(...await at(2));await p.mouse.move(3,400);await rest(650);assert.equal(await text('total'),years?'298':'1,353','look '+k);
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
const parts={mouse,rising,moving,phone,whole,'looks 1 2 3 4 9':()=>looks([1,2,3,4,9]),'looks 5 to 8':()=>looks([5,6,7,8]),'looks on a year':()=>looks([8,2,4,5,1],true)};
for(const [name,part] of Object.entries(parts)){
  if(process.env.ONLY&&!name.startsWith(process.env.ONLY))continue;
  try{await part();console.log('OK  ',name)}catch(e){process.exitCode=1;console.log('FAIL',name,String(e.message).replace(/data:image[^'"]+/g,'…').slice(0,300))}
  finally{while(browsers.length)await browsers.pop().close()}
}
