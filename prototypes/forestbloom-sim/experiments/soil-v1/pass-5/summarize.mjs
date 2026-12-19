import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { med, table, r2 } from '../lib.mjs';
import { cases, living, modes } from './games.mjs';
import { options } from './neighbors.mjs';

const read = f => readFileSync(new URL(f+'.jsonl',import.meta.url),'utf8').trim().split('\n').map(JSON.parse);
const all = [...read('games'),...read('living')], games = all.filter(x=>!x.repeat);
assert.deepEqual(all.map(x=>[x.seed,x.bot,x.delta,x.reach,x.mode,x.repeat]),cases.concat(living));
assert.equal(new Set(all.map(x=>[x.seed,x.bot,x.delta,x.reach,x.mode,x.repeat].join())).size,2028);
const residual = Math.max(...all.flatMap(r=>[Math.abs(r.residP),Math.abs(r.residMc)]));
assert.ok(residual<1e-6 && all.every(r=>r.V>0 && r.seasons===(r.bot==='farmer'?80:40)));
const pct=x=>r2(100*x)+'%', mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const wtl=a=>[a.filter(x=>x>1e-9).length,a.filter(x=>Math.abs(x)<=1e-9).length,a.filter(x=>x< -1e-9).length].join('/');
const doc=['# Distribution results',all.length+' full games including 480 random repeats. Maximum ledger residual '+residual.toExponential(2)+'.'];
const rows=[];
for(const bot of ['farmer','plan8'])for(const delta of [.5,.75])for(const reach of ['cross','square']){
  const group=games.filter(x=>x.bot===bot && x.delta===delta && x.reach===reach);
  if(!group.length) continue;
  const get=mode=>group.filter(x=>x.mode===mode);
  for(const m of [...modes,'living']) {
    const a=get(m), idle=get('idle'), equal=get('equal');
    const diff=(b,fn)=>a.map((r,i)=>{
      assert.equal(r.seed,b[i].seed);assert.equal(r.initial,b[i].initial);
      if(bot==='farmer')assert.deepEqual([r.hands,r.boards],[b[i].hands,b[i].boards]);
      return fn(r,b[i]);
    });
    const gain=(x,y)=>x.V/y.V-1, rel=diff(idle,gain), vs=diff(equal,gain);
    rows.push([bot,delta,reach,m,pct(med(rel)),wtl(rel),pct(med(vs)),wtl(vs),pct(Math.min(...vs)),pct(Math.max(...vs)),
      r2(med(diff(idle,(x,y)=>x.converted-y.converted))),r2(med(a.map(x=>x.transferred))),diff(idle,(x,y)=>x.boards===y.boards).filter(Boolean).length]);
  }
}
doc.push('## Matched games','Changes are medians of paired differences. W/T/L compares Vitality. Ranges compare with equal. Last column counts matching board histories against idle.',
 table(['Bot','δ','Reach','Mode','V vs idle','W/T/L','V vs equal','W/T/L','Min','Max','P converted vs idle','P moved','Boards'],rows));
const random=[];
for(const mode of ['single','highest','lottery']){
  const ranges=[],gains=[];
  for(let seed=1401;seed<=1440;seed++){
    const sample=all.filter(r=>r.seed===seed && r.bot==='farmer'&& r.delta===.75&&r.reach==='cross');
    const values=sample.filter(r=>r.mode===mode).map(r=>r.V);
    assert.equal(values.length,5);
    const base=sample.find(r=>r.mode==='equal');
    assert.ok(sample.every(r=>r.boards===base.boards && r.hands===base.hands));
    ranges.push((Math.max(...values)-Math.min(...values))/base.V);
    gains.push(mean(values)/base.V-1);
  }
  random.push([mode,pct(med(gains)),wtl(gains),pct(med(ranges)),pct(Math.max(...ranges))]);
}
doc.push('## Five draws per board','Farmer, cross, δ = 0.75. Average five scores within each seed before comparing to equal. The draw range is normalized by equal score.',
 table(['Mode','Median vs equal','W/T/L','Median draw range','Max draw range'],random));
const land=read('land'), landRows=[], switches=[];
assert.equal(land.length,800);
for(const mode of ['equal','living','covered','capacity','low']){
  const sample=land.filter(x=>x.mode===mode && x.stock>0);
  const wins=sample.map(r=>r.withMover-r.without);
  const changed=[];
  for(const a of sample.filter(x=>x.site==='fertile')){
    const b=sample.find(x=>x.site==='reserve' && x.delta===a.delta && x.budget===a.budget && x.H===a.H && x.stock===a.stock);
    const before=a.without-b.without, after=Math.max(a.without,a.withMover)-Math.max(b.without,b.withMover);
    if(before*after<0) changed.push([mode,a.delta,a.budget,a.stock,a.H,a.without,b.without,a.withMover,b.withMover]);
  }
  switches.push(...changed);
  landRows.push([mode,wtl(wins),changed.length]);
}
assert.ok(land.filter(r=>!r.stock).every(r=>r.withMover<=r.without+1e-9));
doc.push('## Four paid placements','120 stocked site comparisons per mode. Land flips compare best site before and after allowing a mover in 60 matched settings. Empty patches separately verified.',
 table(['Mode','With mover vs without W/T/L','Land flips'],landRows),
 table(['Mode','δ','Budget','Patch P','Seasons','Fertile without','Reserve without','Fertile with','Reserve with'],switches));
const ring=read('neighbors'), ringRows=[];
assert.equal(ring.length,4572);
for(const n of [1,2,4])for(const pattern of ['even','uneven','stocked'])for(const delta of [.5,.75])for(const budget of [2,4]){
  const sample=ring.filter(x=>x.n===n&&x.pattern===pattern&&x.delta===delta&&x.budget===budget);
  const avg=mode=>mean(sample.filter(x=>x.mode===mode).map(x=>x.V));
  assert.equal(avg('score')-avg('idle'),120);
  ringRows.push([n,pattern,delta,budget,...options.slice(1).map(m=>r2(avg(m)-avg('score')))]);
}
doc.push('## Center planting','Extra Vitality over the alternative scoring card. Random modes average 40 draws. Same 24 P at center, 12 seasons.',
 table(['Neighbors','Pattern','δ','Budget',...options.slice(1)],ringRows));
const future=read('later'), futureRows=[], futureModes=['score','idle','equal','living','covered','capacity','low'];
assert.equal(future.length,504);
for(const a of future.filter(x=>x.mode==='equal')){
  const set=future.filter(x=>x.H===a.H && x.delay===a.delay && x.base===a.base && x.delta===a.delta);
  assert.deepEqual(set.map(r=>r.mode),futureModes);
  futureRows.push([a.delay,a.base,a.delta,a.H,a.stored.map(r2).join(', '),...set.map(r=>r2(r.V))]);
}
const comparisons=futureModes.filter(m=>m!=='equal').map(m=>[m,wtl(futureRows.map(row=>row[7]-row[5+futureModes.indexOf(m)]))]);
doc.push('## Planting later','The last three neighbors arrive on consecutive turns after the delay. Stored P is measured on each empty site just before planting. The score columns show cumulative Vitality.',
  table(['Alternative','Equal vs alternative W/T/L'],comparisons),
  table(['Delay','Later base','δ','Seasons','P stored by equal',...futureModes],futureRows));
writeFileSync(new URL('results.md',import.meta.url),doc.join('\n\n')+'\n');
console.log(doc[1],landRows,random);
