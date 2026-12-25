// Checks that trees grow, die, breed and spread roots in motion, from the pixels of the page. The page's clock is stepped 16 ms per picture.
import puppeteer from '../forestbloom-explainer/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import assert from 'node:assert/strict';
import {START,year} from './src/forest.js';
import {ROOT,stageOf} from './src/pixel-trees.js';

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
  assert.deepEqual(errors,[]);console.log('Life:',Object.entries(seen).map(([k,v])=>k+' '+v.join('/')).join(', '),'pictures in',f.length*16,'ms OK');
}finally{await browser.close()}
