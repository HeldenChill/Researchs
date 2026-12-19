import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { state, put, g, CROSS, add, convert, at } from '../lib.mjs';
import { runSeason } from '../../../src/season.js';
import { step, modes } from './games.mjs';

// Ring of existing scoring trees with a converter outside each one.
// The central planting can score 10 per season instead of moving P.
const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
const self={range:0};
const timer=(reach,action)=>({when:{every:1},reach,kind:'cells',do:[action]});
export const options=['score',...modes,'living'];
export function run(n, pattern, delta, budget, mode, seed){
  const s=state({boardSize:9,soilDelta:delta,soilChargeCaptured:true,distributionSeed:seed});
  for(let i=0;i<n;i++){
    const [x,y]=dirs[n===2?i*2:i];
    const strong=i===0 && pattern!=='even';
    const capacity=pattern==='uneven' ? (strong?4:1) : 2;
    put(s,g('Receiver',timer(self,add(strong?40:20))),4+x,4+y);
    // Only the cell touching this converter has a Receiver.
    put(s,g('Converter',{...timer(CROSS,convert(capacity)),filter:{tags:['Receiver']}}),4+2*x,4+2*y);
    if(strong && pattern==='stocked') at(s,4+x,4+y).p=8;
  }
  at(s,4,4).p=24;
  const rule=mode==='score'?timer(self,add(10)):timer(CROSS,step(mode==='living'?'equal':mode,budget));
  if (mode==='living') rule.kind='trees';
  put(s,g('Center',rule),4,4);
  for(let t=0;t<12;t++)runSeason(s,null);
  const L=s.stats.soil;
  const sum=key=>[...s.cells.values()].reduce((a,c)=>a+c[key],0);
  assert.ok(L.transferred<=24+1e-9 && Math.abs(sum('p')+L.converted-24-(pattern==='stocked'?8:0))<1e-8);
  assert.ok(Math.abs(sum('mc')+L.depleted-.25*L.converted)<1e-8);
  return {n,pattern,delta,budget,mode,seed,V:s.vitality,converted:L.converted,moved:L.transferred};
}
if (import.meta.main){
  const rows=[];
  for(const n of [1,2,4])for(const pattern of ['even','uneven','stocked'])for(const delta of [.5,.75])
    for (const budget of [2,4])for(const mode of options) {
      const samples=['single','lottery','highest'].includes(mode)?40:1;
      for(let seed=1;seed<=samples;seed++)rows.push(run(n,pattern,delta,budget,mode,seed));
    }
  writeFileSync(new URL('neighbors.jsonl',import.meta.url),rows.map(x=>JSON.stringify(x)).join('\n')+'\n');
  console.log(rows.length,'ring runs');
}
