// Browser check for grove-land.html. Pass a folder for optional snapshots.
import puppeteer from '../forestbloom-explainer/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {reachOf,rules,tags} from './src/true-rules.js';
import {year} from './src/scoring.js';
import {start,soil} from './scoring-check.mjs';
import {makeState,placeTree} from '../forestbloom-sim/src/board.js';
import {selectTargets} from '../forestbloom-sim/src/rules.js';
import {CONFIG} from '../forestbloom-sim/src/config.js';
import {REACTION_PRESETS} from '../forestbloom-sim/src/presets.js';
// The demo's reach against the simulator's own target choice, on 60 random boards.
{
 assert.deepEqual(REACTION_PRESETS.map(p=>p.name),['Oak','Birch','Aspen','Linden','Rowan','Willow','Strangler Fig','Yew','Alder','Elder','Hawthorn']);
 let seed=5,compared=0;const rnd=n=>(seed=seed*16807%2147483647)%n,seen=new Set();
 for(let b=0;b<60;b++){
  const board=Array.from({length:36},()=>{const r=rnd(10);return r<3?null:r<4?{dead:true}:{s:rnd(11),m:rnd(11),age:rnd(8)}});
  const state=makeState(1,{...CONFIG,boardSize:6,presetSet:'reaction'}),at=i=>state.cells.get(i%6+','+Math.floor(i/6)),trees=[];
  board.forEach((c,i)=>{if(c?.dead)at(i).snag={tags:['deadwood']};else if(c)trees[i]=placeTree(state,{...REACTION_PRESETS[c.s],tags:tags[c.m],rules:[rules[c.s]]},i%6,Math.floor(i/6),{age:c.age})});
  board.forEach((c,i)=>{
   if(!c||c.dead)return;
   const rule=c.s===6?{...rules[6],pick:undefined}:rules[c.s],real=selectTargets(state,trees[i],rule).map(t=>t.y*6+t.x).sort((p,q)=>p-q),{hit}=reachOf(board,i),mine=[...hit].sort((p,q)=>p-q);
   // Birch, Aspen, Willow and Elder reach trees they cannot change; the demo leaves those out.
   if([1,2,5,9].includes(c.s))assert.ok(mine.every(j=>real.includes(j)));else assert.deepEqual(mine,real,'kind '+c.s);
   seen.add(c.s);compared++;
  });
 }
 assert.equal(seen.size,11);assert.ok(compared>1000);
}
// Six parts, each in its own browser, run side by side.
const half=async test=>{
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader']});
try{
 const p=await browser.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,80)))));
 const picture=()=>p.$eval('#stage',s=>s.toDataURL()),text=id=>p.$eval('#'+id,e=>e.textContent),click=async s=>{await p.click(s);await settle()};
 // Pixels that differ by more than 3 of 255 from the kept picture. Graphics cards round single pixels differently.
 const keep=()=>p.evaluate(()=>{const s=document.querySelector('#stage');window.shot=()=>{const c=new OffscreenCanvas(s.width,s.height).getContext('2d');c.drawImage(s,0,0);return c.getImageData(0,0,s.width,s.height).data};window.kept=window.shot()});
 const changed=()=>p.evaluate(()=>{const a=window.kept,b=window.shot();let n=0;for(let i=0;i<a.length;i+=4)if([0,1,2,3].some(k=>Math.abs(a[i+k]-b[i+k])>3))n++;return n});
 const labels=()=>p.$$eval('#trees span',l=>l.map(e=>e.textContent));
 await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 await p.setViewport({width:1000,height:700});
 await p.goto(process.env.PAGE||new URL('../../docs/explorations/forest-bloom-word-game/grove-land.html',import.meta.url).href);await settle();
 await test({p,settle,picture,keep,changed,text,click,labels});
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
};
const playing=async({p,settle,text,click,labels})=>{
 await click('[data-fix=rules]');assert.equal((await labels())[0],'Oak');assert.equal(await text('left'),'12');
 // From above, the board center is the corner shared by cells 14, 15, 20 and 21.
 await click('#above');
 const [x,y]=await p.evaluate(()=>{const a=document.querySelector('header').offsetHeight,b=document.querySelector('footer').offsetHeight;return[innerWidth/2,a+(innerHeight-a-b)/2]});
 const tap=async(dx,dy)=>{await p.mouse.click(x+dx,y+dy);await settle()};
 await tap(25,25);assert.match(await text('say'),/^Fig wakes\. 17 more trees wake in 4 waves\.$/);
 await tap(-25,25);assert.match(await text('say'),/^Linden planted on .* joins the tree next door/);assert.equal(await text('left'),'11');
 if(process.argv[2])await p.screenshot({path:join(process.argv[2],'grove-above.png')});
 await click('#undo');assert.equal(await text('left'),'12');
 await click('[data-style-name=mech]');assert.equal((await labels())[0],'Windmill');
 await tap(25,25);assert.match(await text('say'),/^Press runs\. 7 more machines wake in \d waves\.$/);
 await tap(-25,25);assert.match(await text('say'),/^Hatchery built on .* joins the machine next door/);
 await click('#undo');await click('#above');await p.mouse.move(2,2);await settle();
 // Keyboard: starts at the last tapped cell, 20. Three steps up is free cell 2.
 await p.focus('#stage');for(const k of ['ArrowUp','ArrowUp','ArrowUp','Enter'])await p.keyboard.press(k);await settle();
 assert.equal(await text('left'),'11');await click('#undo');
};
const looks=async({p,settle,picture,keep,changed,click,labels})=>{
 // Every look and season differs, and each board fix changes the picture and restores it.
 await keep();await click('[data-fix=rules]');assert.ok(await changed()>500);
 await click('[data-fix=rules]');assert.equal(await changed(),0,'rules come back');await click('[data-fix=rules]');
 const seen=new Set();
 for(const look of ['dorf','terra','ygg','mech','simple']){
   await click(`[data-style-name=${look}]`);
   for(const season of ['winter','summer']){await click(`[data-season=${season}]`);seen.add(await picture())}
   assert.equal((await labels())[0],look==='mech'?'Windmill':'Oak');
 }
 assert.equal(seen.size,10);
 await keep();
 for(const k of ['dirt','grid','size']){await click(`[data-fix=${k}]`);assert.ok(await changed()>500,k);await click(`[data-fix=${k}]`);assert.equal(await changed(),0,k+' comes back')}
 for(const width of [390,360]){await p.setViewport({width,height:800});await settle();assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)}
 if(process.argv[2])await p.screenshot({path:join(process.argv[2],'grove-phone.png')});
};
const living=async({p,settle,keep,changed,text,click})=>{
 const key=async k=>{await p.keyboard.press(k);await settle();return text('say')};
 await click('[data-fix=rules]');await p.focus('#stage');
 // Cell 14 is a grown Linden. Cell 9 is a stump, cell 26 a child, cell 7 a sprout.
 assert.match(await key('ArrowUp'),/^Linden, grown, /);assert.match(await key('ArrowRight'),/^Stump, /);
 await key('ArrowLeft');assert.match(await key('ArrowLeft'),/^Oak, sprout, /);
 for(const k of ['ArrowDown','ArrowDown','ArrowRight'])await key(k);assert.match(await key('ArrowDown'),/^Elder × Fig, grown, /);
 // Trees join by color: cell 32 touches no Fig, only a child with Fig color.
 await click('[data-tree="6"]');await p.focus('#stage');assert.match(await key('ArrowDown'),/^Empty, /);
 assert.match(await key('Enter'),/^Fig planted on .* joins the tree next door/);await click('#undo');
 // A year changes the board, undo brings it back.
 await p.evaluate(()=>document.querySelector('#stage').blur());await settle();await keep();const free=await text('left');
 await click('#year');assert.match(await text('say'),/^One year later\. 1 tree died\. Born: .+\.$/);assert.ok(await changed()>500);
 await click('#undo');assert.equal(await text('left'),free);assert.equal(await changed(),0,'undo a year');
 // Twenty years: the count stays honest and no year breaks the page.
 for(let n=0;n<20;n++){await p.click('#year');assert.match(await text('say'),/^One year later\./);const left=+await text('left');assert.ok(left>=0&&left<=36)}
 await settle();if(process.argv[2])await p.screenshot({path:join(process.argv[2],'grove-years.png')});
 for(const look of ['ygg','mech','simple'])await click(`[data-style-name=${look}]`);
};
const honest=async({p,settle,text,click})=>{
 const key=async k=>{await p.keyboard.press(k);await settle();return text('say')},data=k=>p.$eval('#stage',(s,k)=>s.dataset[k],k);
 const go=async(...keys)=>{for(const k of keys)await key('Arrow'+k)};
 // The stump at 9 is not free. Cell 14 is a grown Linden: it breeds with the oldest tree beside it.
 assert.equal(await text('left'),'11');await p.focus('#stage');
 await go('Up');assert.match(await key('Enter'),/^Linden breeds with .* Now: 1\. It stands on good dirt, ×1\.25\.$/);
 await go('Right');assert.match(await key('Enter'),/^A dead tree blocks/);assert.equal(await text('left'),'11');
 // Pointing at Aspen, cell 31, draws roots; leaving hides them.
 await go('Left','Left','Left','Down','Down','Down');assert.equal(await data('roots'),'0');await go('Right');assert.equal(await data('roots'),'0');
 await go('Down');assert.ok(+await data('roots')>10);assert.match(await key('Enter'),/^Aspen wakes trees joined by roots\. Now: \d+\. It stands on rich dirt, ×1\.5\.$/);
 await go('Up');assert.equal(await data('roots')>10,true,'a tapped Aspen keeps its roots');
 // A planted neighbor wakes Aspen. A year breeds no tree onto the board.
 await go('Down','Right');assert.match(await key('Enter'),/^Linden planted\. Aspen wakes \d+ trees: \+[\d,]+\./);assert.equal(await text('left'),'10');
 assert.notEqual(await text('total'),'0');await click('#undo');assert.equal(await text('total'),'0');
 await click('#year');const now=year(start,soil,1);assert.ok(now.gained>0);
 assert.equal(await text('total'),shown(now.gained));assert.match(await text('say'),/^One year later\. \+\d+\. \d+ trees died\. \d+ pairs bred\. Children go to your store/);
 assert.equal(await text('left'),String(now.steps.at(-1).board.filter(c=>c===null).length));
};
const shown=v=>Math.round(v).toLocaleString('en-US');
// Cell 14 has the focus at the start. Cell 32 is free and touches Aspen, cell 2 is free and does not.
const walk=async({p,settle},...keys)=>{await p.focus('#stage');for(const k of keys)await p.keyboard.press(k);await settle()};
const scored=async c=>{
 const {p,settle,keep,changed,text,click}=c,D='ArrowDown',U='ArrowUp';
 await click('[data-tree="1"]');await p.evaluate(()=>document.querySelector('#stage').blur());await settle();await keep();
 await walk(c,D,D,D,'Enter');assert.equal(await text('total'),'1,353');assert.match(await text('say'),/^Birch planted\. Aspen wakes 16 trees: \+1,353\./);
 if(process.argv[2])await p.screenshot({path:join(process.argv[2],'grove-score.png')});
 // A tap only looks. Planting away from Aspen wakes nothing.
 await walk(c,U,'Enter');assert.equal(await text('total'),'1,353');
 await walk(c,U,U,U,U,'Enter');assert.match(await text('say'),/No Aspen next to it/);assert.equal(await text('total'),'1,353');
 // Undo gives back points, trees and the dirt Alder has fed.
 await click('#undo');await click('#undo');assert.equal(await text('total'),'0');
 await p.evaluate(()=>document.querySelector('#stage').blur());await settle();assert.equal(await changed(),0,'undo a planting');
 // The score belongs to True to rules.
 const seen=()=>p.$eval('#score',e=>getComputedStyle(e).display!=='none');
 assert.equal(await seen(),true);await click('[data-fix=rules]');assert.equal(await seen(),false);await click('[data-fix=rules]');
 await click('[data-style-name=mech]');assert.equal(await seen(),false);await click('[data-style-name=simple]');
 // Ten years in a row, then all of them undone.
 for(let n=0;n<10;n++)await p.click('#year');await settle();assert.match(await text('say'),/^One year later\. No points\./);
 for(let n=0;n<10;n++)await p.click('#undo');await settle();assert.equal(await text('total'),'0');assert.equal(await changed(),0,'undo ten years');
 await p.setViewport({width:390,height:800});await settle();await walk(c,D,D,D,D,'Enter');
 const box=await p.$eval('#total',e=>{const r=e.getBoundingClientRect();return[r.left,r.right,innerWidth,document.documentElement.scrollWidth]});
 assert.ok(box[0]>=0&&box[1]<=box[2]&&box[3]<=box[2]);
};
const moving=async c=>{
 const {p,settle,text,click}=c,D='ArrowDown',busy=()=>p.$eval('#pops',e=>e.childElementCount>0),flying=()=>p.waitForFunction(()=>document.querySelector('#pops [data-score]'),{timeout:5000});
 await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}]);await click('[data-tree="1"]');
 // The numbers fly, then the points land by themselves.
 await walk(c,D,D,D,'Enter');assert.equal(await text('total'),'0');await flying();
 await p.waitForFunction(()=>document.querySelector('#total').textContent==='1,353',{timeout:8000});assert.equal(await busy(),false);
 // Undo while they fly: back to before the planting, nothing left behind.
 await click('#undo');await p.focus('#stage');await p.keyboard.press('Enter');await flying();await click('#undo');assert.equal(await text('total'),'0');assert.equal(await busy(),false);assert.equal(await text('left'),'11');
 // A year on top of a planting that still plays: both count once.
 await p.focus('#stage');await p.keyboard.press('Enter');await flying();await click('#year');assert.equal(await text('total'),'1,353');await flying();
 // Changing season or look also lets the points land.
 await click('[data-season=winter]');const total=await text('total');assert.notEqual(total,'1,353');assert.equal(await busy(),false);
 await click('#year');await click('[data-style-name=dorf]');await click('[data-style-name=simple]');assert.notEqual(await text('total'),total);assert.equal(await busy(),false);
};
await Promise.all([half(playing),half(looks),half(living),half(honest),half(scored),half(moving)]);
console.log('Groves, machines, tree life, true rules and scoring: tap, chain, build, undo, keyboard, five looks, board fixes and phone widths OK');
