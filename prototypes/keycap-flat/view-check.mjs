// The view switch of breach-trees.html, one browser at a time.
// ONLY=<part> runs one part. BASE=<file path of the page before the switch> turns on the "flat" part.
import puppeteer from '../forestbloom-explainer/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';

const url=process.env.PAGE||new URL('../../docs/explorations/forest-bloom-word-game/breach-trees.html',import.meta.url).href,base=process.env.BASE&&pathToFileURL(process.env.BASE).href;
const rest=ms=>new Promise(r=>setTimeout(r,ms)),same=(a,b,why)=>assert.ok(a===b,why),browsers=[],close=async()=>{while(browsers.length)await browsers.pop().close()};
// Keeps every WebGL context the page makes, to count them and to lose one.
const spy=()=>{window.gls=[];const make=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,a){const c=make.call(this,k,a);if(c&&/webgl/.test(k))gls.push(c);return c}};
const open=async({page=url,view={width:1280,height:760},motion='reduce',init=spy}={})=>{
  const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:30000});browsers.push(browser);
  const p=await browser.newPage(),errors=[];p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.message));
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:motion}]);await p.setViewport(view);await p.evaluateOnNewDocument(init);await p.goto(page);
  const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,60)))),text=id=>p.$eval('#'+id,e=>e.textContent),picture=()=>p.$eval('#stage',s=>s.toDataURL());
  // Middle of cell i at the first view. Same numbers as fit() in breach.js.
  const at=i=>p.evaluate(i=>{const s=document.getElementById('stage'),b=s.getBoundingClientRect(),k=b.width/s.width,x=i%6,y=Math.floor(i/6);
    return[b.left+(Math.floor(s.width/2)+(x-y)*32)*k,b.top+(Math.floor((s.height-252)/2)+34+(x+y)*16+16)*k]},i);
  // still = the picture with the pointer off the board, after the drop of a planted tree (under 700 ms) is over.
  const still=async()=>{await p.mouse.move(3,400);await rest(700);return picture()},choose=async v=>{await p.select('#view',v);await settle()},tap=async i=>{await p.mouse.click(...await at(i));await settle()};
  await settle();await p.click('#deck button:nth-child(2)');await settle(); // free picking
  return {p,errors,settle,text,picture,at,still,choose,tap};
};

const flat=async()=>{
  const run=async page=>{
    const {p,errors,settle,picture,at,still,tap}=await open({page}),seen=[await still()];
    for(const i of [27,7]){await p.mouse.move(...await at(i));await settle();seen.push(await picture())}
    await p.click('#trees button:nth-child(2)');await tap(32);seen.push(await still());
    await p.click('#year');seen.push(await still());
    const more=page===url?await p.evaluate(()=>({view:document.getElementById('view').value,turnButton:!document.getElementById('spin-home').hidden,webgl:gls.length})):null;
    assert.deepEqual(errors,[]);await close();return {seen,more};
  };
  const before=await run(base),now=await run(url);
  before.seen.forEach((x,k)=>same(now.seen[k],x,'picture '+k+' differs from the page before'));
  assert.deepEqual(now.more,{view:'flat',turnButton:false,webgl:0});
};
const trip=async()=>{
  const {p,errors,still,choose,tap,text}=await open(),first=await still(),turnHidden=()=>p.$eval('#spin-home',b=>b.hidden);
  await choose('3d');assert.equal(await turnHidden(),false);await choose('flat');assert.equal(await turnHidden(),true);same(await still(),first,'there and back');
  // A move made in 3D is the same move.
  await p.click('#trees button:nth-child(2)');await tap(32);const planted=await still(),total=await text('total');await p.click('#undo');
  await choose('3d');await tap(32);await choose('flat');same(await still(),planted,'planted in 3D');assert.equal(await text('total'),total);await p.click('#undo');
  // Undo paints the flat land again. A turned board must not leak into it.
  await choose('3d');await p.focus('#stage');await p.keyboard.press('z');await p.click('#year');await p.click('#undo');await choose('flat');same(await still(),first,'after a turned year and Undo');
  assert.equal(await p.evaluate(()=>gls.length),1,'one WebGL context, however often the view changes');assert.deepEqual(errors,[]);
};
const telling=async()=>{
  const {p,errors,still,choose,text}=await open({motion:'no-preference'}),first=await still();
  await p.click('#year');await rest(400);assert.equal(await text('say'),'Tap the board to skip.');
  await choose('3d');assert.match(await text('say'),/^One year later/);assert.equal(await text('total'),'298');
  await choose('flat');await p.click('#undo');await rest(1000);same(await still(),first,'switched mid-telling, then Undo');assert.deepEqual(errors,[]);
};
const turning=async()=>{
  const {p,errors,still,choose,text,at}=await open(),flatView=await still(),key=async(on,k)=>{await p.focus(on);await p.keyboard.press(k)},undoOff=()=>p.$eval('#undo',b=>b.disabled);
  for(const k of ['z','x','r'])await key('#stage',k);same(await still(),flatView,'Flat ignores Z, X and R');
  await choose('3d');assert.equal(await text('say'),'Drag the board to turn it.');const three=await still();
  await key('#view','z');assert.ok(await still()!==three,'Z turns, also from the dropdown');await p.click('#spin-home');same(await still(),three,'the button goes back');
  const [x,y]=await at(14);await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+120,y,{steps:5});await p.mouse.up();
  assert.ok(await still()!==three,'a drag turns');assert.equal(await undoOff(),true,'and plants nothing');await key('#stage','r');same(await still(),three,'R goes back');
  await choose('flat');same(await still(),flatView,'Flat after a turn');assert.equal(await p.$eval('#stage',s=>s.style.touchAction),'');assert.deepEqual(errors,[]);
};
const layout=async()=>{
  for(const view of [{width:1280,height:760},{width:1366,height:650},{width:800,height:800},{width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true}]){
    const {p,errors,still,choose}=await open({view});
    const row=()=>p.evaluate(()=>{const r=id=>document.getElementById(id).getBoundingClientRect();return {oneRow:r('pick').height<=r('deck').height+1,inside:r('sight').right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth}});
    for(const v of ['flat','3d']){await choose(v);assert.deepEqual(await row(),{oneRow:true,inside:true},view.width+' '+v)}
    if(view.width===1280){const three=await still();await p.setViewport({width:800,height:800});await rest(300);await p.setViewport(view);await rest(300);same(await still(),three,'resized and back')}
    assert.deepEqual(errors,[]);await close();
  }
};
const nowebgl=async()=>{
  const blind=()=>{const make=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,a){return /webgl/.test(k)?null:make.call(this,k,a)}};
  const {p,errors,still,choose,text}=await open({init:blind}),first=await still();
  await choose('3d');assert.equal(await p.$eval('#view',v=>v.value),'flat');
  assert.deepEqual(await p.$$eval('#view option',l=>l.map(o=>o.disabled)),[false,true,true]);
  assert.equal(await text('say'),'This browser cannot draw in 3D.');same(await still(),first,'still flat');assert.deepEqual(errors,[]);
};
const lost=async()=>{
  const {p,errors,at,still,choose,picture}=await open();await choose('3d');const three=await still();
  await p.evaluate(()=>{window.ext=gls[0].getExtension('WEBGL_lose_context');ext.loseContext()});await rest(200);
  await p.mouse.move(...await at(7));await rest(150);assert.ok(await still()!==three,'painted without the GPU, the board is gone');
  await p.evaluate(()=>ext.restoreContext());await rest(500);same(await picture(),three,'the board comes back by itself');assert.deepEqual(errors,[]);
};

for(const [name,part] of Object.entries({flat,trip,telling,turning,layout,nowebgl,lost})){
  if(process.env.ONLY&&!name.startsWith(process.env.ONLY))continue;
  if(name==='flat'&&!base){console.log('SKIP flat: set BASE to the page before the switch');continue}
  try{await part();console.log('OK  ',name)}catch(e){process.exitCode=1;console.log('FAIL',name,String(e.message).slice(0,300))}finally{await close()}
}
