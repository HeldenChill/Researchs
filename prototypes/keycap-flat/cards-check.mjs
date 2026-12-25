// Browser check for the cards, the store and the hybrid looks of breach-trees.html. Pass a folder for snapshots.
import puppeteer from '../forestbloom-explainer/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {START,plant,year} from './src/forest.js';
import {open as deal} from './src/hand.js';
import {drift} from './src/words.js';

const url=process.env.PAGE||new URL('../../docs/explorations/forest-bloom-word-game/breach-trees.html',import.meta.url).href,browsers=[],rest=ms=>new Promise(r=>setTimeout(r,ms));
const open=async (view,motion='reduce')=>{
  const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:15000});browsers.push(browser);
  const p=await browser.newPage(),errors=[];p.setDefaultTimeout(5000);p.setDefaultNavigationTimeout(20000);p.on('pageerror',e=>errors.push(e.message));
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:motion}]);await p.setViewport(view);await p.goto(url);if(process.env.VIEW)await p.select('#view',process.env.VIEW);
  const text=id=>p.$eval('#'+id,e=>e.hidden?'':e.textContent),settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,60))));
  const at=i=>p.evaluate(i=>{const s=document.getElementById('stage'),b=s.getBoundingClientRect(),k=b.width/s.width,x=i%6,y=Math.floor(i/6);
    return[b.left+(Math.floor(s.width/2)+(x-y)*32)*k,b.top+(Math.floor((s.height-252)/2)+34+(x+y)*16+16)*k]},i);
  const ids=box=>p.$$eval('#'+box+' [data-id]',l=>l.map(e=>e.dataset.id)),marked=name=>p.$$eval('.'+name,l=>l.map(e=>e.dataset.id)),plates=async()=>[await text('age'),await text('total'),await text('best')].join();
  const roles=()=>p.evaluate(()=>{const of=r=>[...document.querySelectorAll('#row [data-role='+r+']')].map(e=>e.dataset.id);return {plant:of('plant'),paid:of('absorbed'),ready:document.body.classList.contains('ready')}}),seen=id=>p.evaluate(id=>{const b=document.querySelector('#row [data-id="'+id+'"] button'),r=b.getBoundingClientRect();for(let y=r.top+10;y<Math.min(innerHeight,r.bottom);y+=8)for(let x=r.left+6;x<r.right;x+=6)if([[0,0],[10,0],[0,10],[10,10]].every(([a,c])=>document.elementFromPoint(x+a,y+c)?.closest('button')===b))return [x+5,y+5];return null},id),
    choose=async(...l)=>{for(const id of l){const spot=await seen(id);assert.ok(spot,'a player can reach card '+id);await p.mouse.click(...spot);await settle()}},undo=()=>p.$eval('#undo',b=>b.disabled);
  await settle();return {p,errors,text,settle,at,ids,marked,plates,roles,choose,seen,undo,snap:n=>process.argv[2]&&p.screenshot({path:join(process.argv[2],n+'.png')}),flying:()=>p.$$eval('.flying,.copy',l=>l.length),picture:()=>p.$eval('#stage',s=>s.toDataURL())};
};
const {board:start,soil}=START,one=year(start,soil,1),kidsOf=r=>r.steps.flatMap(s=>s.births).length,born=kidsOf(one),later=kidsOf(year(one.steps.at(-1).board,one.steps.at(-1).soil,2));
const pay=async()=>{
  const {p,errors,text,settle,at,ids,marked,plates,roles,choose,undo,snap,picture}=await open({width:1280,height:760});
  const hand=await ids('hand'),store=await ids('store'),first=await picture(),tap=async i=>{await p.mouse.click(...await at(i));await settle()},NOBODY={plant:[],paid:[],ready:false};
  assert.equal(hand.length,3);assert.equal(store.length,2);assert.equal(await plates(),'1,0,0');await snap('cards-open');
  await tap(9);assert.match(await text('say'),/Pick a card/);assert.equal(await undo(),true,'no card, no planting');
  // The example is a free move: no card is used, and Undo takes it back.
  await p.click('#again');await settle();assert.deepEqual([await ids('hand'),(await ids('store')).slice(0,2)],[hand,store]);await p.click('#undo');await p.mouse.move(3,400);await settle();assert.deepEqual(await ids('store'),store);assert.equal(await picture(),first);
  // The first tree absorbs nothing, one click makes it ready.
  await choose(hand[0]);assert.deepEqual(await roles(),{plant:[hand[0]],paid:[],ready:true});await p.mouse.move(...await at(32));await settle();assert.match(await text('when'),/^Tap to plant/);await snap('cards-plan');
  await tap(32);assert.deepEqual([await ids('hand'),await ids('store')],[hand.slice(1),store]);assert.deepEqual(await roles(),NOBODY);assert.equal(await undo(),false);
  // The second absorbs one, and the player says which. Without it nothing is planted.
  await choose(hand[1]);assert.deepEqual(await roles(),{plant:[hand[1]],paid:[],ready:false});await tap(9);assert.deepEqual(await ids('hand'),hand.slice(1));assert.equal(await text('say'),'Choose 1 more card to absorb.');
  await choose(store[0]);assert.deepEqual(await roles(),{plant:[hand[1]],paid:[store[0]],ready:true});await choose(store[0]);assert.deepEqual(await roles(),{plant:[hand[1]],paid:[],ready:false},'clicked again it is given back');
  await choose(store[1]);await snap('cards-pay');await tap(9);assert.deepEqual([await ids('store'),await ids('hand')],[[store[0]],[hand[2]]]);
  // The third absorbs two, one is there: nothing is planted and the page says how many are left.
  const said=await plates();await choose(hand[2]);assert.equal(await text('say'),'Only 1 card left. This tree needs 2.');await tap(29);assert.deepEqual([await ids('hand'),await ids('store'),await plates()],[[hand[2]],[store[0]],said]);
  await p.mouse.move(...await at(29));await settle();assert.match(await text('when'),/^Tap to plant/,'the cell is still free');
  await p.click('#undo');await settle();assert.deepEqual([await ids('store'),await ids('hand')],[store,hand.slice(1)]);assert.deepEqual(await roles(),NOBODY);
  await p.click('#undo');await p.mouse.move(3,400);await settle();assert.deepEqual(await ids('hand'),hand);assert.equal(await picture(),first,'two undos bring everything back');
  // Thrown onto the board by dragging, and by keys alone.
  const box=await (await p.$('#hand [data-id="'+hand[2]+'"]')).boundingBox();await p.mouse.move(box.x+50,box.y+60);await p.mouse.down();await p.mouse.move(box.x+60,box.y+20,{steps:3});await p.mouse.move(...await at(9),{steps:4});await settle();
  assert.match(await text('when'),/^Tap to plant/,'the plan shows while dragging');await p.mouse.up();await settle();assert.deepEqual(await ids('hand'),hand.slice(0,2));assert.equal(await p.$$eval('.flying,.copy',l=>l.length),0);
  await p.click('#undo');await p.focus('#hand [data-id="'+hand[1]+'"] button');await p.keyboard.press('Enter');await settle();assert.deepEqual((await roles()).plant,[hand[1]],'a card can be picked by key right after a drag');
  await p.keyboard.press('q');await settle();assert.deepEqual((await roles()).plant,[hand[0]],'nothing to absorb: the next card takes its place');
  await p.focus('#stage');await p.keyboard.press('ArrowUp');for(let k=0;k<6;k++)await p.keyboard.press('ArrowDown');await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight');
  await p.keyboard.press('Enter');await settle();if(await undo())assert.match(await text('say'),/./);else{assert.deepEqual(await ids('hand'),hand.slice(1));await p.click('#undo')}
  // A year: children in the store, a new hand, the first tree is free again.
  await p.click('#year');await settle();assert.equal(await plates(),'2,348,348');assert.equal((await ids('store')).length,2+born);const next=await ids('hand');assert.ok(next.length===3&&!next.some(i=>hand.includes(i)));await choose(next[0]);assert.equal((await roles()).ready,true);
  // Rowan with Linden's gift clears the dead Maple in the third year and brings its card back. Born this year, that card can neither be planted nor absorbed.
  await p.click('#year');await settle();const was=await ids('store');await choose(store[0]);await tap(32);const [kid,...more]=(await ids('store')).filter(i=>!was.includes(i));assert.ok(kid&&!more.length,'one child at once');assert.deepEqual(await marked('sleeps'),[kid]);
  await choose(kid);assert.deepEqual(await roles(),NOBODY);assert.match(await text('say'),/next year/);const [dealt]=await ids('hand');await choose(dealt,kid);assert.deepEqual(await roles(),{plant:[dealt],paid:[],ready:false},'it does not pay either');assert.match(await text('say'),/next year/);
  for(let k=0;k<3;k++)await p.click('#undo');await p.mouse.move(3,400);await settle();assert.equal(await plates(),'1,0,0');assert.deepEqual([await ids('hand'),await ids('store')],[hand,store]);assert.equal(await picture(),first);assert.deepEqual(errors,[]);
};
// With motion: skipped, replayed or in another look, every child is in the store once and nothing keeps flying.
const moving=async()=>{
  const {p,errors,text,settle,at,ids,marked,plates,flying,undo}=await open({width:1280,height:760},'no-preference'),hand=await ids('hand'),skip=async()=>{await p.mouse.click(...await at(9));await settle()};
  // Silent with the sound off, heard with it on, for a thrown card too.
  await p.evaluate(()=>{window.tones=0;const make=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){tones++;return make.call(this)}});
  for(const loud of [false,true]){await p.click('#sound');const was=await p.evaluate(()=>tones);await p.keyboard.press('q');await p.mouse.click(...await at(9));await rest(700);assert.equal(await p.evaluate(()=>tones)>was,loud,loud?'a thrown card is heard':'silent with the sound off');await skip();await p.click('#undo')}
  await p.click('#rate');await p.click('#year');await p.waitForFunction(()=>document.querySelectorAll('.coming').length>0);await rest(900);await skip();
  const store=await ids('store'),next=await ids('hand');assert.equal(store.length,2+born);assert.equal(new Set(store).size,store.length);assert.deepEqual(await marked('coming'),[]);assert.equal(await flying(),0);assert.equal(await plates(),'2,348,348');
  for(const again of [()=>p.click('#again'),()=>p.keyboard.press('3'),()=>p.select('#look','6')]){
    await again();await rest(300);assert.equal((await marked('coming')).length,born);await skip();
    assert.deepEqual(await ids('store'),store);assert.deepEqual(await ids('hand'),next);assert.equal(await plates(),'2,348,348');assert.equal(await flying(),0);assert.deepEqual(await marked('coming'),[]);
  }
  await p.click('#undo');await settle();assert.deepEqual(await ids('hand'),hand);
  // A card is thrown. Skipping or going back takes it out of the air.
  await p.keyboard.press('q');await p.mouse.click(...await at(9));assert.ok(await flying()>0,'the card flies');await skip();assert.equal(await flying(),0);assert.deepEqual(await ids('hand'),hand.slice(1));
  await p.keyboard.press('w');await p.keyboard.press('e');await p.mouse.click(...await at(29));assert.equal(await flying(),2,'the tree and the card it absorbs');await p.click('#undo');assert.equal(await flying(),0);assert.deepEqual(await ids('store'),store.slice(0,2));
  await p.click('#undo');assert.equal(await undo(),true);
  // Let the second year end by itself: the store fills one by one.
  await p.click('#year');await rest(300);await skip();
  await p.evaluate(()=>{window.seen=[];new MutationObserver(()=>{const n=document.querySelectorAll('.coming').length;if(seen.at(-1)!==n)seen.push(n)}).observe(document.getElementById('store'),{attributes:true,subtree:true,childList:true})});
  await p.click('#year');await p.waitForFunction(()=>document.querySelector('#say').textContent.startsWith('One year later'),{timeout:14000});await rest(400);
  // On a slow computer two of them can land in one picture, but never all.
  const seen=await p.evaluate(()=>seen);assert.ok(seen[0]===later&&seen.at(-1)===0&&seen.length>3&&seen.every((n,k)=>!k||n<seen[k-1]),'they come one by one: '+seen);assert.equal((await ids('store')).length,2+born+later);assert.equal(await flying(),0);assert.deepEqual(errors,[]);
};
// The window over a pointed card: a moving demo and the five signs. Chosen, the panel at the side also says who gave each ability. The three looks change hybrids only.
const shown=async()=>{
  const {p,errors,text,settle,at,ids,choose,snap,picture}=await open({width:1280,height:760},'no-preference'),store=await ids('store'),demo=()=>p.$eval('#info .demo',c=>c.toDataURL()),first=await picture();
  await p.hover('#store [data-id="'+store[0]+'"]');await settle();assert.match(await p.$eval('#info h2',e=>e.textContent),/\s×\s/);assert.equal(await p.$$eval('#info .signs span',l=>l.length),5,'when, where, whom and two abilities');
  const seen=new Set();for(let k=0;k<8;k++){seen.add(await demo());await rest(200)}assert.ok(seen.size>4,'the demo moves');
  // Rowan with Linden's birth: first the dead tree is cleared, then its seed rises.
  const seedFrames=await p.evaluate(async()=>{const c=document.querySelector('#info .demo'),g=c.getContext('2d'),has=(d,r,q,b)=>{for(let k=0;k<d.length;k+=4)if(d[k]===r&&d[k+1]===q&&d[k+2]===b)return true;return false},out=[];for(const from=performance.now();performance.now()-from<4500;){await new Promise(r=>requestAnimationFrame(r));const d=g.getImageData(0,0,c.width,c.height).data;out.push([has(d,0xc9,0xab,0x80),has(d,0xab,0xd1,0x6e)])}return out});
  assert.ok(seedFrames.some(f=>f[0])&&seedFrames.filter(f=>f[1]).length>5,'both abilities play');assert.ok(!seedFrames.some(f=>f[0]&&f[1]),'the seed comes after the clearing');
  await choose(store[0]);assert.deepEqual(await p.$$eval('#parts .who',l=>l.map(e=>e.alt)),['Rowan','Linden'],'each ability names who gave it');await p.keyboard.press('Escape');
  const arts=new Set();for(const k of [0,1,2]){await p.select('#mix',String(k));await settle();arts.add(await p.$eval('#store img',i=>i.src));await snap('cards-look-'+(k+1));await p.mouse.move(3,400);await settle();assert.equal(await picture(),first,'no hybrid on the board, no change');await p.hover('#store [data-id="'+store[0]+'"]')}
  assert.equal(arts.size,3,'the store shows the look');
  // Planted, each look draws it differently.
  await p.select('#mix','0');await p.click('#store [data-id="'+store[0]+'"] button');await p.mouse.click(...await at(9));await rest(300);await p.mouse.click(...await at(5));await p.click('#year');await rest(300);await p.mouse.click(...await at(5));
  const boards=new Set();for(const k of [0,1,2]){await p.select('#mix',String(k));await p.mouse.move(3,400);await rest(500);boards.add(await picture());await snap('board-look-'+(k+1))}assert.equal(boards.size,3);
  // All trees: free picking as before, and the hand stays as it is.
  const hand=await ids('hand');await p.click('#deck button:nth-child(2)');await p.click('#trees button:nth-child(4)');await p.mouse.click(...await at(32));await settle();await p.mouse.click(...await at(9));assert.match(await text('say'),/^Linden planted/);
  await p.click('#deck button');await settle();assert.deepEqual(await ids('hand'),hand);assert.deepEqual(errors,[]);
};
// Two abilities. Both bred seeds look different on the board in each of the three looks, a child without an ability of the other parent
// looks like its body in all of them. A face has one box in its corner for each ability, and arrows where luck changed a number.
const two=async()=>{
  const {p,errors,settle,at,ids,choose,seen,picture,snap}=await open({width:1280,height:760}),still=async()=>{await p.mouse.move(3,400);await settle();return picture()},looks=async()=>{const l=[];for(const k of [0,1,2]){await p.select('#mix',String(k));l.push(await still())}return new Set(l).size};
  // Runs of the frame color down the left edge of the boxes that stick out of the card.
  const boxes=id=>p.$eval('#row [data-id="'+id+'"] .face',f=>{const c=Object.assign(document.createElement('canvas'),{width:f.naturalWidth,height:f.naturalHeight}).getContext('2d');c.drawImage(f,0,0);const d=c.getImageData(2,0,1,f.naturalHeight).data;let n=0;for(let y=0;y<f.naturalHeight-40;y++)if(d[y*4+3]&&!(y&&d[y*4-1]))n++;return n});
  const hand=await ids('hand'),store=await ids('store');assert.deepEqual([await boxes(hand[0]),await boxes(store[0]),await boxes(store[1])],[1,2,2],'one box in the corner for each ability');
  for(const id of store){await p.click('#store [data-id="'+id+'"] button');await p.mouse.click(...await at(9));assert.equal(await looks(),3,'three looks of '+id);await p.click('#undo')}
  // The children of the first two years: who has arrows, and which.
  let {board,soil:ground}=START;const born=[];for(const n of [1,2]){await p.click('#year');const r=year(board,ground,n);born.push(...r.steps.flatMap(s=>s.births).map(b=>b.card));({board,soil:ground}=r.steps.at(-1))}await settle();
  const kids=(await ids('store')).slice(2);assert.equal(kids.length,born.length);assert.ok(born.some(c=>Object.values(drift(c)).flat().some(Boolean)),'luck changed one of them');
  for(const [k,id] of kids.entries()){await choose(id);for(const other of [...await ids('hand'),...await ids('store')])assert.ok(await seen(other),'with '+id+' chosen, card '+other+' can be reached');await p.mouse.move(3,400);await settle();const {when,range,abilities}=drift(born[k]);assert.deepEqual(await p.$$eval('#parts .drift',l=>l.map(e=>e.alt)),[when,range,...abilities].filter(Boolean).map(d=>d>0?'more':'less'),'arrows of '+id);assert.match(await p.$eval('#when',e=>e.textContent),new RegExp('Lives '+born[k].genome.lifespan+' years'))}
  await snap('cards-two');
  const plain=born.findIndex((c,k)=>c.gift===null&&k<3);assert.ok(plain>=0);await p.keyboard.press('Escape');await choose(kids[plain]);await p.mouse.click(...await at(9));assert.equal(await looks(),1,'its body in every look');assert.deepEqual(errors,[]);
};
// Dealt and bred cards are one hand in the middle of the window, drawn in hard pixels: a fan, a tilt to the pointer, the rule above
// the card, a big lift when picked. They never lie on a cell or on the side panel, and a bred card is told apart in three ways.
const held=async(view,motion='no-preference')=>{
  const {p,errors,settle,at,ids,snap}=await open(view,motion),calm=motion==='reduce',hand=await ids('hand'),name=view.width+(calm?'-calm':'');await rest(700);
  const look=id=>p.evaluate(id=>{const c=document.querySelector('#bar [data-id="'+id+'"]'),b=c.querySelector('button'),f=c.querySelector('.face'),r=e=>{const q=e.getBoundingClientRect();return {l:q.left,t:q.top,r:q.right,b:q.bottom,w:q.width,h:q.height}},s=getComputedStyle(c),t=document.getElementById('info');
    const g=Object.assign(document.createElement('canvas'),{width:f.naturalWidth,height:f.naturalHeight}).getContext('2d');g.drawImage(f,0,0);const px=g.getImageData(0,0,f.naturalWidth,f.naturalHeight).data;let soft=0;for(let k=3;k<px.length;k+=4)if(px[k]!==0&&px[k]!==255)soft++;
    const round=[c,...c.querySelectorAll('*')].filter(e=>{const q=getComputedStyle(e);return q.borderRadius!=='0px'||/blur|drop-shadow\([^)]*\) \S+ \S+ [1-9]/.test(q.filter)}).length;
    return {card:r(c),face:r(b),pic:r(f),src:f.src,size:b.offsetWidth+'x'+b.offsetHeight,tall:b.offsetHeight/b.offsetWidth,soft,round,hard:getComputedStyle(f).imageRendering,scale:f.offsetWidth/f.naturalWidth,turn:parseFloat(s.rotate)||0,bob:s.animationName,tilt:b.style.cssText+c.style.getPropertyValue('--ry'),name:c.querySelector('b')?.textContent,says:b.getAttribute('aria-label'),tip:t.hidden?null:r(t)}},id);
  const free=async()=>{const bad=[];for(let i=0;i<36;i++){const [x,y]=await at(i);if(await p.evaluate((x,y)=>document.elementFromPoint(x,y)?.id!=='stage',x,y))bad.push(i)}return bad};
  const store=await ids('store'),all=[];for(const id of [...hand,...store])all.push(await look(id));await snap('hand-'+name);
  for(const c of all){assert.ok(c.tall>1.25,'taller than wide');assert.equal(c.size,all[0].size,'dealt and bred have one size');assert.equal(c.soft+c.round,0,'hard pixels: no half clear pixel, round corner or blur');assert.equal(c.hard,'pixelated');if(!view.isMobile)assert.equal(c.scale,2,'one card pixel is as large as one of a tree');assert.ok(c.name)}
  assert.ok(all.every((c,k)=>!k||c.turn>all[k-1].turn),'a fan');assert.equal(all[0].bob==='none',calm);assert.deepEqual(await free(),[],'no card lies on a cell');
  const middle=async()=>{const l=[];for(const i of [...await ids('hand'),...await ids('store')])l.push(await look(i));return (l[0].card.l+l.at(-1).card.r)/2-view.width/2};assert.ok(Math.abs(await middle())<=3,'the hand is in the middle, off by '+await middle());
  const beside=await p.$eval('#side',e=>e.getBoundingClientRect().left);if(beside>view.width/2)assert.ok(all.at(-1).pic.r<=beside+8,'the panel stays free: '+all.at(-1).pic.r+' '+beside);
  assert.ok(all.slice(0,3).every(c=>/dealt at random/.test(c.says))&&all.slice(3).every(c=>/bred/.test(c.says)));
  const arts=[];for(const k of [2,1,0]){await p.select('#kin',String(k));await settle();arts.push([(await look(hand[0])).src,(await look(store[0])).src])}assert.equal(new Set(arts.map(a=>a[0])).size,1,'a dealt card keeps its face');assert.equal(new Set(arts.map(a=>a[1])).size,3,'three ways to show a bred card');await rest(300);
  const under=id=>p.evaluate(id=>{const a=document.getElementById(id).getBoundingClientRect();return a.height?[...document.querySelectorAll('#row .face')].map(f=>f.getBoundingClientRect()).filter(f=>Math.min(a.right,f.right)-Math.max(a.left,f.left)>10&&Math.min(a.bottom,f.bottom)-Math.max(a.top,f.top)>10).map(f=>[a.left,a.bottom,f.left,f.top].map(Math.round).join()):[]},id);
  const whole=async when=>{const low=[];for(const i of [...await ids('hand'),...await ids('store')])low.push((await look(i)).face.b);assert.ok(low.every(b=>b<=view.height+1),when+': whole cards, '+low);assert.equal(await p.evaluate(()=>document.scrollingElement.scrollTop+document.getElementById('bar').scrollTop),0,when+': the page stays')};await whole('at rest');
  const id=hand[1],{l,t,w,h}=all[1].card;
  if(!view.isMobile){
    await p.mouse.move(l+w*.85,t+h*.3,{steps:3});await rest(350);const one=await look(id);await snap('hand-hover-'+name);await p.mouse.move(l+w*.15,t+h*.3,{steps:3});await rest(200);const two=await look(id);
    assert.equal(one.tilt===two.tilt,calm,'it tilts to the pointer');assert.ok(one.tip,'the rule stands above the card');assert.ok(one.tip.b<=one.pic.t&&one.tip.t>=0&&one.tip.l>=0&&one.tip.r<=view.width,JSON.stringify(one));
    await p.mouse.move(view.width-5,5);await rest(300);assert.equal((await look(id)).tip,null);
  }
  await p.click('#hand [data-id="'+id+'"] button');await rest(900);const up=await look(id);assert.ok(all[1].face.t-up.face.t>=(view.isMobile?8:28),'picked, it stands out');assert.equal(up.tip,null,'the rule makes room for the plan');await whole('picked');
  await p.mouse.move(...await at(9));await rest(300);await snap('hand-picked-'+name);assert.deepEqual(await under('card'),[],'the plan is not under a card');
  // One card played: the others close up and stay a fan. In the air it is still the whole card.
  await p.mouse.click(...await at(9));await rest(60);if(!calm){const [b,c]=await p.$eval('.card.copy',e=>[e.querySelector('b').offsetHeight,e.offsetHeight]);assert.ok(Math.abs(b/c-15/92)<.03,'the thrown card has its name, '+b+' of '+c)}await rest(140);await p.mouse.click(...await at(5));await rest(600);const left=[];for(const i of await ids('hand'))left.push(await look(i));assert.equal(left.length,2);assert.ok(left[0].turn<left[1].turn&&left[1].card.l-left[0].card.l<w*1.2,'closed up');assert.ok(Math.abs(await middle())<=3,'still in the middle');await p.mouse.move(view.width-5,5);await rest(300);await snap('hand-two-'+name);assert.deepEqual(await under('story'),[],'the list is not under a card');
  assert.deepEqual(errors,[]);
};
// All fourteen kinds and both hybrids: the whole card can be read, and the board keeps its size in a low window.
const room=async view=>{
  const {p,errors,settle,at,ids,snap}=await open(view),low=()=>p.evaluate(()=>{const tip=!document.getElementById('info').hidden,c=document.getElementById(tip?'info':'card'),s=tip?innerHeight:document.getElementById('side').getBoundingClientRect().bottom,all=[...c.children].filter(e=>e.getBoundingClientRect().height);return {over:Math.round(c.getBoundingClientRect().bottom-s),cut:Math.round(Math.max(...all.map(e=>e.getBoundingClientRect().bottom))-c.getBoundingClientRect().bottom),top:Math.round(c.getBoundingClientRect().top),demo:Math.round(Math.max(...(tip?['.demo']:['#demo','#kids']).map(n=>c.querySelector(n).getBoundingClientRect().height))),name:c.querySelector(tip?'h2':'#name').textContent}});
  const bad=[],look=async()=>{const r=await low();if(r.over>0||r.cut>0||r.top<0||r.demo<90)bad.push(JSON.stringify(r))};
  assert.ok(await p.$eval('#stage',s=>s.getBoundingClientRect().width/s.width)>=2,'the board keeps its size');
  for(const id of await ids('store')){await p.hover('#store [data-id="'+id+'"]');await settle();await look()}
  // Trees that will breed show two children in place of the small board.
  for(const i of [25,31]){await p.mouse.move(...await at(i));await rest(300);await settle();assert.equal(await p.$$eval('#kids .kid',l=>l.length),2);await look();await snap('cards-kids-'+view.height+'-'+i)}
  // Fig says the most: four lines of rule, two of what happens, two of its age.
  for(const i of [21,28]){await p.mouse.move(...await at(i));await settle();await look();await snap('cards-fig-'+view.height+'-'+i)}
  // The same with the list of points open.
  await p.click('#hand [data-id] button');await p.mouse.click(...await at(32));await settle();assert.ok(await p.$$eval('#story li',l=>l.length)>5);for(const id of (await ids('store')).slice(0,2)){await p.hover('#store [data-id="'+id+'"]');await settle();await look()}await snap('cards-list-'+view.height);
  await p.click('#deck button:nth-child(2)');await p.click('#undo');for(let k=1;k<15;k++){await p.click('#trees button:nth-child('+k+')');await p.mouse.move(...await at(9));await settle();await look();if(k===8)await snap('cards-low-'+view.height);await p.mouse.move(3,300)}
  assert.deepEqual(bad,[]);assert.deepEqual(errors,[]);
};
const phone=async()=>{
  const {p,errors,text,settle,at,snap}=await open({width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true}),tap=async i=>{await p.touchscreen.tap(...await at(i));await settle()};
  await (await p.$('#hand [data-id] button')).tap();await settle();await snap('cards-phone');await tap(20);assert.match(await text('when'),/^Tap to plant/);await snap('cards-phone-plan');
  assert.ok(await p.evaluate(()=>{const s=document.getElementById('stage'),b=s.getBoundingClientRect(),k=b.height/s.height;return document.getElementById('card').getBoundingClientRect().top>=b.top+(Math.floor((s.height-252)/2)+34+150)*k}),'the card leaves the board free');await tap(20);assert.equal(await p.$$eval('#hand [data-id]',l=>l.length),2);
  const fits=()=>p.evaluate(()=>{const s=document.getElementById('row'),b=s.getBoundingClientRect();return {page:document.documentElement.scrollWidth<=innerWidth,tall:document.documentElement.scrollHeight<=innerHeight,store:b.right<=innerWidth&&b.width>60,scrolls:s.scrollWidth>s.clientWidth}});
  const few=await fits();assert.ok(few.page&&few.tall&&few.store,JSON.stringify(few));
  await p.evaluate(()=>{const s=document.getElementById('store');while(s.children.length<30)s.append(s.children[0].cloneNode(true));dispatchEvent(new Event('resize'))});assert.deepEqual(await fits(),{page:true,tall:true,store:true,scrolls:true});await snap('cards-phone-30');
  assert.deepEqual(errors,[]);
};
const parts={'hand 1280':()=>held({width:1280,height:760}),'hand 1366':()=>held({width:1366,height:650}),'hand 800':()=>held({width:800,height:800}),'hand calm':()=>held({width:1280,height:760},'reduce'),'hand phone':()=>held({width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true}),
  pay,moving,shown,two,phone,'room 1280':()=>room({width:1280,height:760}),'room 1366':()=>room({width:1366,height:650})};
for(const [name,part] of Object.entries(parts)){
  if(process.env.ONLY&&!name.startsWith(process.env.ONLY))continue;
  try{await part();console.log('OK  ',name)}catch(e){process.exitCode=1;console.log('FAIL',name,String(e.message).replace(/data:image[^'"]+/g,'…').slice(0,300))}
  finally{while(browsers.length)await browsers.pop().close()}
}
