// Fixed planting schedule. All 4 converters already exist, targeting living receivers only.
// Empty soil can retain P before the next three receivers arrive, one per season.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { state,put,at,g,add,convert,CROSS } from '../lib.mjs';
import { runSeason } from '../../../src/season.js';
import { step } from './games.mjs';
const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
const timer=(reach,action)=>({when:{every:1},reach,kind:'cells',do:[action]});
export function trial(mode,delay,base,delta) {
  const s=state({boardSize:9,soilChargeCaptured:true,soilDelta:delta});
  for(const [dx,dy] of dirs) {
    put(s,g('K',{...timer(CROSS,convert(2)),filter:{tags:['Receiver']}}),4+dx*2,4+dy*2);
  }
  const plant=(i,value)=>{
    const [dx,dy]=dirs[i];
    put(s,g('Receiver',timer({range:0},add(value))),4+dx,4+dy);
  };
  plant(0,20);
  at(s,4,4).p=24;
  const rule=mode==='score'?timer({range:0},add(10)):timer(CROSS,step(mode==='living'?'equal':mode,4));
  if (mode==='living') rule.kind='trees';
  put(s,g('Center',rule),4,4);
  const stored=[],rows=[];
  for(let t=0;t<24;t++) {
    if(t>=delay && t<delay+3){
      const i=t-delay+1, [dx,dy]=dirs[i];
      stored.push(at(s,4+dx,4+dy).p);
      plant(i,base);
    }
    runSeason(s,null);
    const L=s.stats.soil, cells=[...s.cells.values()];
    assert.ok(Math.abs(cells.reduce((a,c)=>a+c.p,0)+L.converted-24)<1e-8);
    assert.ok(Math.abs(cells.reduce((a,c)=>a+c.mc,0)+L.depleted-.25*L.converted)<1e-8);
    if([12,16,24].includes(t+1)) rows.push({mode,delay,base,delta,H:t+1,V:s.vitality,stored:[...stored],converted:L.converted,spent:L.depleted});
  }
  return rows;
}
if(import.meta.main) {
  const results=[];
  for(const delay of [1,3,6,9])for(const base of [10,20,40])for(const delta of [.5,.75])
    for(const mode of ['score','idle','equal','living','covered','capacity','low'])results.push(...trial(mode,delay,base,delta));
  writeFileSync(new URL('later.jsonl',import.meta.url),results.map(x=>JSON.stringify(x)).join('\n')+'\n');
}
