// Each site has four turns to place support trees. Compare the best plan using
// a mover with the best plan using its slot for another tree. No random selectors here.
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { at, state, put, g, CROSS, add, wake, deposit, convert } from '../lib.mjs';
import { SQ, every, walk, HS } from '../pass-2/util.mjs';
import { step } from './games.mjs';

const positions = [[3,2],[3,4],[4,2],[4,4]];
const sites = {fertile:[1.5,0], reserve:[0.5,24]};
const cards = {
  S:g('S',{when:{on:'activate'},reach:SQ,filter:{tags:['A']},do:[add(10)]}),
  K:g('K',every('A',convert(2))),
  D:g('D',every('A',deposit(1))),
};
export function solve(site, stock, delta, mode, budget) {
  const s = state({boardSize:8,soilChargeCaptured:true,soilDelta:delta});
  const [m0,p]=sites[site];
  // The center A wakes B and support scorers. B and C each contribute 10.
  put(s,g('A',{when:{every:1},reach:SQ,filter:{tags:['B','S']},do:[wake]}),3,3);
  put(s,g('B',{when:{on:'activate'},reach:CROSS,filter:{tags:['C']},do:[add(10),wake]}),4,3);
  put(s,g('C',{when:{on:'activate'},reach:CROSS,filter:{tags:['Z']},do:[add(10)]}),5,3);
  put(s,g('Z',[]),6,3);
  Object.assign(at(s,3,3),{m0,p});
  at(s,2,3).p=stock;
  const mover=g('M',{when:{every:1},reach:CROSS,kind:mode==='living'?'trees':'cells',
    do:[step(mode==='living'?'equal':mode,budget)]});
  const place=(board,c)=>{
    if(c==='M') {
      if(at(board,2,3).tree) return false;
      put(board,mover,2,3);
    } else put(board,cards[c],...positions.find(([x,y])=>!at(board,x,y).tree));
    return true;
  };
  const results=HS.map(H=>({site,stock,delta,mode,budget,H,without:-1,withMover:-1}));
  let n=0;
  walk(s,'SKDM',place,4,(seq,V,end)=>{
    n++;
    const k=seq.includes('M')?'withMover':'without';
    for(const row of results) if(V[row.H]>row[k]) {
      row[k]=V[row.H];row[k+'Order']=seq.join('');
    }
    const L=end.stats.soil;
    assert.ok(L.transferred<=stock+1e-7 && L.nonFinite===0);
  });
  assert.equal(n,81+108);
  return results;
}
if(import.meta.main) {
  const rows=[];
  for(const site of Object.keys(sites)) for(const stock of [0,12,24,48])
    for(const delta of [.5,.75]) for(const budget of [2,4])
      for(const mode of ['equal','living','low','covered','capacity']) rows.push(...solve(site,stock,delta,mode,budget));
  writeFileSync(new URL('land.jsonl',import.meta.url),rows.map(x=>JSON.stringify(x)).join('\n')+'\n');
  console.log(rows.length,'site results at five horizons');
}
