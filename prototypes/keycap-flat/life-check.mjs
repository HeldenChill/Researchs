// Checks that trees grow, die, breed and spread roots in motion, from the pixels of the page. The page's clock is stepped 16 ms per picture.
import puppeteer from '../forestbloom-explainer/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import assert from 'node:assert/strict';
import {START,KINDS,plant,year,cardOf,childrenOf,pure} from './src/forest.js';
import {ROOT,stageOf,kinds} from './src/pixel-trees.js';
const LOSS={strangle:'#e0703c',toll:'#d98ae0',birth:'#ff8fa8'}; // as in life.js

const url=process.env.PAGE||new URL('../../docs/explorations/forest-bloom-word-game/breach-trees.html',import.meta.url).href;
const alive=c=>c&&!c.dead,paid=r=>r.steps.reduce((a,s)=>a+Math.round(s.gained),0); // the page adds up the rounded steps
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:30000});
try{
  const p=await browser.newPage(),errors=[];p.setDefaultTimeout(5000);p.on('pageerror',e=>{errors.push(e.message);console.log('page error:',e.message)});
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}]);await p.setViewport({width:1280,height:760});
  await p.evaluateOnNewDocument(()=>{let t=1000,q=[];performance.now=()=>t;window.requestAnimationFrame=f=>q.push(f);window.step=()=>{t+=16;const r=q;q=[];for(const f of r)f(t)};
    const make=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,a){return make.call(this,k,k==='2d'?{willReadFrequently:true}:a)}});
  await p.goto(url);await p.waitForFunction(()=>document.getElementById('stage').width>300,{polling:50});if(process.env.VIEW)await p.select('#view',process.env.VIEW);
  await p.evaluate(()=>{
    for(let k=0;k<5;k++)step();
    const s=document.getElementById('stage'),g=s.getContext('2d'),ox=Math.floor(s.width/2)-32,oy=Math.floor((s.height-252)/2)+34;
    const sum=(d,x,y,w,h)=>{let n=7;for(let b=y;b<y+h;b++)for(let a=x;a<x+w;a++){const k=(b*s.width+a)*4;n=(n*31+d[k]+d[k+1]*3+d[k+2]*7)|0}return n};
    // One number for the middle of every cell, and one for the cut earth in front, which only moves when the whole board shakes.
    window.film=n=>Array.from({length:n},()=>{step();const d=g.getImageData(0,0,s.width,s.height).data;return [...Array(36).keys()].map(i=>sum(d,ox+(i%6-Math.floor(i/6))*32+20,oy+(i%6+Math.floor(i/6))*16-8,24,32)).concat(sum(d,ox+20,oy+196,24,12),document.getElementById('total').textContent)});
    window.count=color=>{const d=g.getImageData(0,0,s.width,s.height).data,[r,q,b]=color.match(/\w\w/g).map(h=>parseInt(h,16));let n=0;for(let k=0;k<d.length;k+=4)if(d[k]===r&&d[k+1]===q&&d[k+2]===b)n++;return n};
  });
  const at=i=>p.evaluate(i=>{const s=document.getElementById('stage'),b=s.getBoundingClientRect(),k=b.width/s.width,x=i%6,y=Math.floor(i/6);return[b.left+(Math.floor(s.width/2)+(x-y)*32)*k,b.top+(Math.floor((s.height-252)/2)+34+(x+y)*16+16)*k]},i);
  // Roots of the Aspen in cell 31: they spread while it is pointed at and pull back afterwards.
  const roots=()=>p.evaluate(async c=>{const out=[];for(let k=0;k<40;k++){step();out.push(count(c))}return out},ROOT);
  await p.mouse.move(...await at(31));const out=await roots();await p.mouse.move(3,400);const back=await roots();
  const grows=out.filter((n,k)=>k&&n>out[k-1]).length,falls=back.filter((n,k)=>k&&n<back[k-1]).length;
  assert.ok(out[0]<out[8]&&out[8]<out[39]&&grows>=8,'roots spread step by step: '+out);assert.ok(back[0]>0&&back[39]===0&&falls>=6,'roots pull back: '+back);
  // Years of life. The strip has a frame of its own color, a lost mark the color of its cause.
  await p.evaluate(()=>{const s=document.getElementById('stage'),g=s.getContext('2d'),ox=Math.floor(s.width/2)-32,oy=Math.floor((s.height-252)/2)+34,rgb=h=>h.match(/\w\w/g).map(q=>parseInt(q,16));
    window.tell=(i,colors)=>{const d=g.getImageData(ox+(i%6-Math.floor(i/6))*32+10,oy+(i%6+Math.floor(i/6))*16-14,44,60).data;return colors.map(rgb).map(([a,b,c])=>{let n=0;for(let k=0;k<d.length;k+=4)if(d[k]===a&&d[k+1]===b&&d[k+2]===c)n++;return n})};
    window.follow=(n,cells,colors)=>Array.from({length:n},()=>{step();return cells.map(i=>tell(i,colors))})});
  const FRAME='#4f6a66',look=[FRAME,LOSS.strangle,LOSS.toll,LOSS.birth,'#efe6d0'],run=n=>p.evaluate(n=>{for(let k=0;k<n;k++)step()},n),off=async()=>{await p.mouse.move(3,400);await run(60)},picture=()=>p.$eval('#stage',s=>s.toDataURL());
  const over=()=>p.evaluate(()=>document.getElementById('say').textContent.startsWith('One year later')),play=async cells=>{const seen=[];await p.click('#year');for(;;){seen.push(...await p.evaluate((c,l)=>follow(60,c,l),cells,look));if(await over())break;assert.ok(seen.length<2400,'the year ends')}seen.push(...await p.evaluate((c,l)=>follow(90,c,l),cells,look));return seen};
  // How often the years left get fewer while the strip stands there.
  const drops=(seen,c)=>{const n=seen.filter(f=>f[c][0]>0).map(f=>f[c][4]);return n.filter((x,k)=>k&&x<n[k-1]).length};
  await off();const calm=await picture(),frames=()=>p.evaluate(c=>count(c),FRAME);assert.equal(await frames(),0,'no strip on a forest at rest');
  await p.mouse.move(...await at(28));await run(20);assert.ok(await p.evaluate(c=>tell(28,[c])[0],FRAME)>0,'the pointed tree shows its years');assert.ok(await p.evaluate(c=>tell(27,[c])[0],FRAME)>0,'and so does the tree that Fig will strangle');await off();assert.equal(await picture(),calm);
  // A dead tree: pointed at, it stands there as a ghost. Two trees that will breed at the year's end have a heart between them.
  await p.evaluate(()=>{const s=document.getElementById('stage'),g=s.getContext('2d'),ox=Math.floor(s.width/2),oy=Math.floor((s.height-252)/2)+50;
    window.above=i=>[...g.getImageData(ox+(i%6-Math.floor(i/6))*32-8,oy+(i%6+Math.floor(i/6))*16-34,16,14).data].join();
    window.middleOf=color=>{const [r,q,b]=color.match(/\w\w/g).map(h=>parseInt(h,16)),d=g.getImageData(0,0,s.width,s.height).data;let n=0,x=0,y=0;for(let k=0;k<d.length;k+=4)if(d[k]===r&&d[k+1]===q&&d[k+2]===b){n++;x+=k/4%s.width;y+=Math.floor(k/4/s.width)}return n?{n,x:x/n-ox,y:y/n-oy}:null}});
  const above=()=>p.evaluate(()=>above(2)),heart=()=>p.evaluate(()=>middleOf('#ff8fa8')),none=await above();
  await p.mouse.move(...await at(2));await run(20);assert.notEqual(await above(),none,'the dead tree stands there as a ghost');await off();assert.equal(await picture(),calm);
  await p.mouse.move(...await at(25));await run(20);{const h=await heart(),[x,y]=[(1-4+1-5)/2*32,(1+4+1+5)/2*16];assert.ok(h&&Math.abs(h.x-x)<6&&Math.abs(h.y-y)<14,'a heart between 25 and 31: '+JSON.stringify(h)+' '+x+','+y)}
  await p.mouse.move(...await at(27));await run(20);assert.equal(await heart(),null,'cell 27 will not breed');await off();
  // First year: the Fig in cell 28 strangles the tree in cell 27, and the Linden in cell 14 pays for two births.
  const first=year(START.board,START.soil,1).steps.flatMap(s=>s.paid);assert.deepEqual([first.filter(q=>q.why==='strangle').map(q=>[q.i,q.by,q.years]),first.filter(q=>q.i===14).length],[[[27,28,2]],2]);
  const one=await play([27,14,2]);assert.ok(one.filter(f=>f[0][1]>20).length>=15,'vines hold cell 27');assert.ok(one.filter(f=>f[0][0]>0).length>=30,'with its strip');assert.equal(drops(one,1),3,'cell 14 loses twice, then the year that passed shows too');
  // What was taken stays in the color of its cause until the next move. A dead tree keeps no strip.
  {const end=one.at(-1);assert.ok(end[0][1]>0&&end[0][4]>0,'what Fig took from cell 27 stays: '+end[0]);assert.ok(end[1][3]>0,'what two births took from cell 14 stays: '+end[1]);assert.equal(end[2].reduce((a,b)=>a+b),0,'no strip over the dead tree')}
  await off();const told=await picture();
  // Skipped in the middle of the losses it ends the same, and Undo brings the first picture back.
  const at27=one.findIndex(f=>f[0][1]>20);await p.click('#undo');await off();assert.equal(await picture(),calm,'undone');await p.click('#year');await run(at27+4);await p.mouse.click(...await at(9));await off();assert.equal(await picture(),told,'skipped');
  await p.click('#undo');await p.click('#year');await run(at27+4);await p.click('#undo');await off();assert.equal(await picture(),calm,'undone in the middle');
  // Walnut in cell 15 wakes the Fig in cell 21: purple on the way, and the year falls off in purple.
  await p.click('#deck button:nth-child(2)');await p.click('#trees button:nth-child('+(KINDS.findIndex(k=>k.name.endsWith('Walnut'))+1)+')');await p.mouse.click(...await at(15));await off();
  const two=await play([21]);assert.ok(two.filter(f=>f[0][2]>0).length>=12,'the price of being woken is purple');await p.click('#undo');await p.click('#undo');await p.click('#deck button');await off();assert.equal(await picture(),calm);
  // Rowan with Linden's birth: the stump goes down, and the seed rises from there. The first cell and year in which only this happens come from the simulator.
  const seeder=childrenOf(pure(4),pure(3))[0];let found=null;
  for(let i=0;i<36&&!found;i++)if(!START.board[i]){let {board,soil}=plant(START.board,START.soil,i,seeder,1).steps.at(-1);for(let n=2;n<8&&!found;n++){const r=year(board,soil,n);for(const s of r.steps)if(s.births.length===1&&s.births[0].back)found={i,n,j:s.births[0].by[1]};({board,soil}=r.steps.at(-1))}}
  assert.ok(found);await p.click('#store [data-id] button');await p.mouse.click(...await at(found.i));await off();for(let n=2;n<found.n;n++){await p.click('#year');await p.mouse.click(...await at(found.i));await run(4)}
  await p.click('#year');const seeds=[];for(;;){seeds.push(...await p.evaluate(()=>Array.from({length:60},()=>{step();return middleOf('#abd16e')})));if(await over())break;assert.ok(seeds.length<2400)}
  {const x=(found.j%6-Math.floor(found.j/6))*32,y=(found.j%6+Math.floor(found.j/6))*16;assert.ok(seeds.some(s=>s&&s.n<40&&Math.abs(s.x-x)<8&&s.y<y&&s.y>y-60),'the seed rises over the stump of cell '+found.j)}
  for(let n=1;n<=found.n;n++)await p.click('#undo');await off();assert.equal(await picture(),calm);
  // The third year: a kill, deaths of age and births. Which cells change comes from the simulator. The years before are skipped.
  let {board:start,soil}=START;for(let n=1;n<3;n++){await p.click('#year');({board:start,soil}=year(start,soil,n).steps.at(-1))}
  const before=[1,2].reduce((s,n)=>{const r=year(s.board,s.soil,n);return {...r.steps.at(-1),n:s.n+paid(r)}},{...START,n:0}).n,third=year(start,soil,3),{steps}=third,end=steps.at(-1).board,deaths=steps.flatMap(s=>s.deaths),births=steps.flatMap(s=>s.births);
  await p.click('#year');const f=[];
  for(;;){f.push(...await p.evaluate(()=>film(60)));if(await p.evaluate(()=>document.getElementById('say').textContent.startsWith('One year later')))break;assert.ok(f.length<2400,'the year ends')}
  f.push(...await p.evaluate(()=>film(90)));
  // Pictures in which only this cell moved, not the whole board, once the points of the first step are paid: deaths and births come then.
  const big=n=>n.toLocaleString('en-US'),full=f.findIndex(x=>x[37]===big(before+Math.round(steps[0].gained)));assert.ok(f.at(-1)[37]===big(before+paid(third))&&full>60,f.at(-1)[37]+' '+before+' '+paid(third));
  const moved=i=>f.filter((x,k)=>k>full&&x[i]!==f[k-1][i]&&x[36]===f[k-1][36]).length;
  const seen={};const need=(name,cells,n)=>{const m=cells.map(moved);seen[name]=m;assert.ok(cells.length&&m.every(k=>k>=n),`${name}: ${cells.map((c,k)=>c+' moved in '+m[k])}, at least ${n} wanted`)};
  need('killed',deaths.filter(d=>d.how==='kill').map(d=>d.i),100);
  need('old age',deaths.filter(d=>d.how==='age').map(d=>d.i),35);
  need('breeding',[...new Set(births.flatMap(b=>b.by))],15);
  need('growing',start.map((c,i)=>i).filter(i=>alive(start[i])&&alive(end[i])&&stageOf(start[i])!==stageOf(end[i])),40);
  need('stump gone',start.map((c,i)=>i).filter(i=>start[i]?.dead&&!end[i]),20);
  // What is left of the Cypress in cell 14 lies in its own colors, not in those of an Oak.
  const [cypress,oak]=await p.evaluate(l=>tell(14,l),[13,0].map(k=>kinds[k].leaf[2]));assert.ok(end[14].dead&&cypress>3&&!oak,'leaves of Cypress around its stump: '+cypress+' '+oak);
  assert.deepEqual(errors,[]);console.log('Life:',Object.entries(seen).map(([k,v])=>k+' '+v.join('/')).join(', '),'pictures in',f.length*16,'ms OK');
}finally{await browser.close()}
