// Browser check for pay-styles.html: in each look the marks say what pick.js says, nothing is planted or bought before it is paid,
// the effect is short, marks stay readable beside an open window, nothing is cut off. Pass a folder for pictures. PART=marks|play|play-plates|play-tuck|play-roots|ready|size runs one part.
import puppeteer from '../forestbloom-explainer/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {NONE,click,ready} from './src/pick.js';
const url=new URL('../../docs/explorations/forest-bloom-word-game/pay-styles.html',import.meta.url).href,part=process.env.PART;
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:30000});
try{
  const p=await browser.newPage(),errors=[],wait=ms=>new Promise(r=>setTimeout(r,ms)),shot=name=>process.argv[2]?p.screenshot({path:join(process.argv[2],name+'.png')}):0;
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultNavigationTimeout(20000);
  const open=async(w=1280,h=760)=>{await p.setViewport({width:w,height:h});await p.goto(url);await wait(400);assert.deepEqual(errors,[])};
  const roles=()=>p.evaluate(()=>{const l=[...document.querySelectorAll('#row .card')],of=r=>l.filter(e=>e.dataset.role===r).map(e=>+e.dataset.id);return {plant:of('plant'),paid:of('absorbed').sort((a,b)=>a-b),empty:document.querySelectorAll('#row .slots i:not(.full)').length,ids:l.map(e=>+e.dataset.id)}});
  const press=s=>p.evaluate(s=>document.querySelector(s).click(),s),card=id=>press('#row [data-id="'+id+'"] button'),trees=()=>p.evaluate(()=>window.trees()),at=i=>p.evaluate(i=>window.spot(i),i);
  const FREE=20,LOOKS=['plates','tuck','roots'];
  if(!part||part==='marks'){
    await open();let seed=7;const rnd=n=>(seed=(seed*16807)%2147483647)%n;
    for(const [k,look] of LOOKS.entries())for(let need=0;need<4;need++){
      await press('#looks button:nth-child('+(k+1)+')');await press('#price button:nth-of-type('+(need+1)+')');assert.equal(await p.$eval('body',e=>e.dataset.pay),look);
      let mine=NONE;const {ids}=await roles();assert.equal(ids.length,6);
      const list=Array.from({length:30},()=>ids[rnd(6)]),after=await p.evaluate(list=>list.map(id=>{
        document.querySelector('#row [data-id="'+id+'"] button').click();const l=[...document.querySelectorAll('#row .card')],of=r=>l.filter(e=>e.dataset.role===r).map(e=>+e.dataset.id);
        return {plant:of('plant'),paid:of('absorbed').sort((a,b)=>a-b),empty:document.querySelectorAll('#row .slots i:not(.full)').length,ready:document.body.classList.contains('ready')}}),list);
      for(const [n,r] of after.entries()){
        mine=click(mine,list[n],need);const note=look+', price '+need+', click '+n;
        assert.deepEqual([r.plant,r.paid],[mine.plant===null?[]:[mine.plant],[...mine.paid].sort((a,b)=>a-b)],note);
        assert.equal(r.empty,mine.plant===null?0:need-mine.paid.length,note+': empty places');assert.equal(r.ready,ready(mine,need),note);
      }
    }
  }
  if(!part||part.startsWith('play')){
    for(const [k,look] of LOOKS.entries()){
      if(part&&part!=='play'&&part!=='play-'+look)continue;
      await open();await press('#looks button:nth-child('+(k+1)+')');await press('#price button:nth-of-type(3)');
      let {ids}=await roles();const [a,b,c]=ids,was=await trees(),[x,y]=await at(FREE);
      // One of two places is empty: a click on a free cell plants nothing, and nothing is let go.
      await card(b);await card(a);await p.mouse.click(x,y);await wait(60);assert.equal(await trees(),was,look+': nothing planted');assert.deepEqual((await roles()).plant,[b]);assert.match(await p.$eval('#say',e=>e.textContent),/1 more card/);
      // Dragging it there does not help either.
      const box=await p.evaluate(id=>{const r=document.querySelector('#row [data-id="'+id+'"] .face').getBoundingClientRect();return [r.left+r.width*.6,r.top+r.height*.5]},b);
      const drag=async()=>{await p.mouse.move(...box);await p.mouse.down();await p.mouse.move(box[0],box[1]-60,{steps:3});await p.mouse.move(x,y,{steps:3});await p.mouse.up();await wait(40)};
      await drag();assert.equal(await trees(),was,look+': dragged, nothing planted');assert.deepEqual((await roles()).plant,[b],'still the tree');assert.deepEqual((await roles()).paid,[a]);
      // Beside the open window of another card one can still read which card is planted, and how much is missing.
      await p.mouse.move(5,300);const near=ids[ids.indexOf(b)+1];await p.hover('#row [data-id="'+near+'"] .face');await wait(300);assert.ok(await p.$eval('#info',e=>!e.hidden),'the window is open');await shot(look+'-window');
      const seen=await p.evaluate(()=>{const box=document.getElementById('info').getBoundingClientRect(),free=e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right<=box.left||r.left>=box.right||r.top>=box.bottom+10)};return [...document.querySelectorAll('#row [data-role=plant] .tag,#row .slots i:not(.full)')].filter(e=>getComputedStyle(e).display!=='none').map(free)});
      assert.ok(seen.length&&seen.every(Boolean),look+': no mark under the window '+seen);
      // Paid: planted, the three cards are gone, all within a quarter of a second.
      await card(c);await p.mouse.move(x,y);await wait(60);await shot(look+'-ready');await p.mouse.click(x,y);
      const ms=await p.evaluate(()=>Math.max(...document.getAnimations().filter(a=>a.effect.target?.closest?.('.copy')).map(a=>a.effect.getComputedTiming().endTime)));assert.ok(ms>0&&ms<=250,look+': the effect takes '+ms);
      assert.equal(await trees(),was+1);assert.deepEqual((await roles()).ids,ids.filter(i=>![a,b,c].includes(i)));assert.equal(await p.$eval('#price [aria-pressed=true]',e=>e.textContent),'3','the next one costs more');
      await wait(500);assert.equal(await p.$$eval('.copy',l=>l.length),0,'nothing left behind');
      // Three cards are left, one to plant and two to absorb, but the price is three.
      await card((await roles()).ids[0]);assert.match(await p.$eval('#say',e=>e.textContent),/^Only 2 cards left\. This tree needs 3\.$/);
      // The offer costs two. It takes the chosen ones, no others.
      await press('#again');({ids}=await roles());await press('#offer');await card(ids[4]);await press('#offer');assert.equal((await roles()).ids.length,6,'an offer clicked too early lets go');assert.deepEqual((await roles()).paid,[]);
      await press('#offer');await card(ids[4]);await card(ids[1]);await shot(look+'-shop');await press('#offer');assert.deepEqual((await roles()).ids,ids.filter((_,n)=>n!==1&&n!==4));assert.ok(await p.$eval('#offer',e=>e.disabled),'sold');
    }
  }
  // All places full: the hand snaps shut, the tree turns green, the free cells light up. Gone again with the first card that is let go.
  if(!part||part==='ready'){
    await open();await press('#looks button:nth-child(2)');await press('#price button:nth-of-type(3)');const {ids}=await roles(),[a,b,c]=ids,free=36-await trees();
    const state=(click='')=>p.evaluate(click=>{if(click)document.querySelector(click).click();return {cells:window.lit(),rim:getComputedStyle(document.querySelector('#row [data-role=plant]')??document.body).getPropertyValue('--rim').trim(),
      moves:document.getAnimations().filter(a=>a.id==='snap').map(a=>[a.effect.target.closest('.card')?.dataset.role??'spark',a.effect.getComputedTiming().endTime])}},click);
    // What one click does, read before the next picture.
    const after=state,of=id=>'#row [data-id="'+id+'"] button';
    for(const id of [b,a]){const s=await after(of(id));assert.deepEqual([s.cells,s.rim,s.moves],[0,'',[]],'not full: nothing')}
    const full=await after(of(c));assert.equal(full.cells,free,'every free cell is lit');assert.notEqual(full.rim,'','the rim has another color');
    assert.deepEqual([...new Set(full.moves.map(m=>m[0]))].sort(),['absorbed','plant','spark'],'tree, absorbed cards and sparks');assert.ok(full.moves.every(m=>m[1]<=450),'short: '+Math.max(...full.moves.map(m=>m[1])));
    for(const ms of [90,60,90]){await wait(ms);await shot('ready-'+ms+'-'+Date.now()%100000)}await wait(500);await shot('ready-still');assert.equal((await state()).moves.length,0,'over');assert.equal(await p.$$eval('.spark',l=>l.length),0,'no spark left');
    const [x,y]=await at(FREE);await p.mouse.move(x,y);await wait(60);assert.equal((await state()).cells,0,'the plan of a cell takes over');await p.mouse.move(700,40);await wait(60);assert.equal((await state()).cells,free);
    const less=await after(of(a));assert.deepEqual([less.cells,less.rim],[0,''],'one card let go: over at once');
    // A free tree is ready with the first click. An offer lights no cells: it is bought where it is.
    await press('#price button:nth-of-type(1)');const zero=await after(of(a));assert.equal(zero.cells,free);assert.ok(zero.moves.some(m=>m[0]==='plant'));
    await after('#offer');await after(of(a));const sale=await after(of(b));assert.equal(sale.cells,0);assert.ok(await p.$eval('#offer',e=>getComputedStyle(e).borderColor==='rgb(159, 224, 106)'),'the offer turns green');await wait(500);await shot('ready-shop');
    await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);await press('#again');await press('#price button:nth-of-type(1)');const calm=await after('#row .card button');assert.deepEqual([calm.cells,calm.moves],[free,[]],'without motion only the colors');
  }
  if(!part||part==='size')for(const [w,h] of [[1280,760],[390,844]]){
    await open(w,h);
    for(const [k,look] of LOOKS.entries())for(const n of [0,3,5]){ // a card at each end and one in the middle
      await press('#looks button:nth-child('+(k+1)+')');await press('#price button:nth-of-type(4)');const {ids}=await roles();await card(ids[n]);for(const id of ids.filter((_,m)=>m!==n).slice(0,2))await card(id);await wait(260);if(n!==5)await shot(look+'-'+w+'-'+n);
      const out=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll('.tag,.slots i,button,#say,#offer *')].flatMap(e=>{const r=e.getBoundingClientRect(),cut=e.scrollWidth-e.clientWidth>1&&!['inline','none'].includes(getComputedStyle(e).display)&&!e.closest('.card>button');return r.width&&getComputedStyle(e).visibility!=='hidden'&&(r.left<-1||r.right>innerWidth+1||r.bottom>innerHeight+1||cut)?[e.className+' '+e.textContent.slice(0,20)]:[]})]);
      assert.deepEqual(out,[0],look+' at '+w+', card '+n);
    }
    if(w>900)for(const i of [21,1,FREE]){const [x,y]=await at(i);if(i===FREE)await press('#price button:nth-of-type(1)');if(i===FREE)await card((await roles()).ids[0]);await p.mouse.move(x,y);await wait(120);await shot('board-'+i)}
  }
  assert.deepEqual(errors,[]);console.log('pay study OK');
}finally{await browser.close()}
