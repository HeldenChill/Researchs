// The telling of the score study against the simulator, for the moves of the page. Then, with SHOTS=<folder>, the page itself in a hidden Chrome.
import assert from 'node:assert/strict';
import {MOVES} from './src/score-moves.js';
import {tell,timing,merging,PLANS} from './src/score-tell.js';

for(const m of MOVES){
  const stages=tell(m.fires,m.before),last=stages.at(-1),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,m.name+': '+a+' is not '+b);
  near(last.result,m.gained);
  for(const s of stages){assert.equal(s.rows.reduce((n,r)=>n+r.add,0),Math.round(s.sum));near(1+s.parts.reduce((n,p)=>n+p.add,0),s.mult)}
  for(const [name,plan] of [['clean'],...Object.entries(PLANS)]){const {trees,end,time}=merging(m.fires,m.waves,m.planted,plan),first=end?[end]:trees.filter(n=>n.pay);near(first.reduce((n,x)=>n+x.result,0),m.gained);
    // A number is complete before it is multiplied, and leaves only after that.
    for(const n of trees){if(n.done){near(n.sums.at(-1).v*n.mult,n.result);assert.ok(n.sums.at(-1).at<n.done)}for(const go of n.goes)assert.ok(go.at>(n.done??n.show))}
    console.log(m.name+', merging, '+name+': '+(time.land/1000).toFixed(1)+' s until the score is in')}
  for(const one of [false,true]){const t=timing(stages,m.waves,one);assert.ok(t.stages.every(s=>s.rows.every(r=>r<s.done)&&s.parts.every(p=>p<s.done)));console.log(m.name,Math.round(m.gained),stages.length+' stages',(t.land/1000).toFixed(1)+' s until the score is in')}
}
if(process.env.SHOTS){
  const {default:puppeteer}=await import('../forestbloom-explainer/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js');
  const url=new URL('../../docs/explorations/forest-bloom-word-game/score-styles.html',import.meta.url).href;
  const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:60000});
  try{
    const p=await browser.newPage(),errors=[];p.setDefaultTimeout(8000);p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});
    await p.setViewport({width:1200,height:620});
    await p.evaluateOnNewDocument(()=>{let t=1000,q=[];performance.now=()=>t;window.requestAnimationFrame=f=>q.push(f);window.step=ms=>{t+=ms;const r=q;q=[];for(const f of r)f(t)}});
    await p.goto(url);
    const shot=async(name,way,digits,move,at,size)=>{
      await p.select('#look','4');await p.select('#way',String(way));await p.select('#digits',String(digits));if(size)await p.$eval('#thick',(e,v)=>{e.value=v;e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'))},size);await p.click(`[data-move="${move}"]`);
      let was=0;for(const ms of at){await p.evaluate(d=>step(d),ms-was);was=ms;await p.screenshot({path:process.env.SHOTS+'/'+name+'-'+ms+'.png'})}
    };
    for(const s of JSON.parse(process.env.LIST??'[["first",0,3,2,[1300,4150]],["thick",1,3,2,[4150]],["net",2,3,2,[4150]],["glow",3,3,2,[4150]],["vines",4,3,2,[4150]]]'))await shot(...s);
    // Pointing at the Aspen after the telling shows what it added and its multiplier.
    await p.select('#look','2');await p.select('#digits','0');await p.click('[data-move="0"]');await p.evaluate(()=>step(9000));
    {const plain=await p.$eval('#stage',c=>c.toDataURL()),b=await p.$eval('#stage',c=>{const r=c.getBoundingClientRect();return {x:r.x,y:r.y,k:r.width/c.width}});await p.mouse.move(b.x+(290-128)*b.k,b.y+(68+96+16)*b.k);await p.evaluate(()=>step(16));assert.notEqual(await p.$eval('#stage',c=>c.toDataURL()),plain);await p.screenshot({path:process.env.SHOTS+'/pointing.png'});await p.mouse.move(2,2)}
    // Every way of merging on the moves with branches and with several chains.
    await p.select('#look','4');await p.select('#digits','3');
    for(let w=0;w<10;w++)for(const m of [2,3]){await p.select('#way',String(w));await p.click(`[data-move="${m}"]`);await p.evaluate(()=>{for(let k=0;k<40;k++)step(300)});assert.equal(await p.$eval('#stage',c=>c.dataset.score),String(Math.round(MOVES[m].gained)))}
    // Every look with every move, and every kind of number on the branching one, to the end.
    let plays=0;
    for(let l=0;l<5;l++)for(let d=0;d<4;d++)for(let m=0;m<MOVES.length;m++){
      if(d!==3&&m!==2)continue;plays++;
      await p.select('#look',String(l));await p.select('#digits',String(d));await p.click(`[data-move="${m}"]`);await p.evaluate(()=>{for(let k=0;k<18;k++)step(700)});
      assert.equal(await p.$eval('#stage',c=>c.dataset.score),String(Math.round(MOVES[m].gained)));
    }
    assert.deepEqual(errors,[]);console.log('page: '+plays+' plays, each ends on the right score, no errors');
  }finally{await browser.close()}
}
