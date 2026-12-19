import { isMainThread, parentPort, Worker } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { startSeason, endSeason } from '../../../src/economy.js';
import { BOTS } from '../../../src/bots.js';
import { PLAN } from '../pass-2/games.mjs';
import { setup } from '../pass-3/supply.mjs';
import { distributions } from '../../../src/distribution.js';

export const modes = ['idle', ...distributions];
export function step(mode, amount=2) {
  return mode === 'idle' ? {verb:'transfer', dir:'in', amount:0}
    : {verb:'transfer', dir:'out', amount, distribution:mode};
}

export function simulate(seed, bot, delta, reach, mode, repeat=0) {
  const s = setup(seed, bot, delta, reach === 'cross' ? 'baseline' : 'convertOnly');
  s.cfg.distributionSeed = seed * 7919 + repeat * 1299709;
  const mover = s.pool.find(g=>g.name==='Ex Transfer').rules[0];
  if (mode === 'living') mover.kind = 'trees';
  mover.do = [step(mode === 'living' ? 'equal' : mode)];
  const cells = [...s.cells.values()], sum = f => cells.reduce((a,c)=>a+c[f],0);
  const initial = sum('p'), policy = PLAN[bot] ?? BOTS[bot];
  const hands = createHash('sha256'), boards = createHash('sha256');
  for (let t=0;t<s.cfg.years*s.cfg.seasonsPerYear;t++) {
    startSeason(s);
    hands.update(JSON.stringify(s.hand.map(g=>g.name)));
    policy(s);
    endSeason(s);
    boards.update(JSON.stringify(s.trees.map(t=>[t.genome.name,t.x,t.y])));
  }
  const {converted, transferred, depleted, deposited, deathDeposited, nonFinite, peakMc} = s.stats.soil;
  const unused = sum('p'), supply = initial+deposited+deathDeposited;
  const residP = unused+converted-supply, residMc = sum('mc')+depleted-.25*converted;
  assert.ok(!nonFinite && Number.isFinite(s.vitality) && Math.max(Math.abs(residP),Math.abs(residMc)) < 1e-6);
  let activations=0, recipients=0, split=0;
  for (const e of s.chainLog) {
    const moves = e.soil.filter(o=>o.op==='transfer'&&o.actual>0);
    if (!moves.length) continue;
    assert.ok(moves.reduce((a,o)=>a+o.actual,0) <= 2+1e-9);
    activations++; recipients+=moves.length; if(moves.length>1) split++;
  }
  return {seed,bot,delta,reach,mode,repeat,V:s.vitality,seasons:s.season,initial,supply,unused,transferred,converted,depleted,peakMc,
    residP,residMc,activations,recipients,split,boards:boards.digest('hex'),hands:hands.digest('hex')};
}

export const cases = [];
for (const bot of ['plan8','farmer']) for (const delta of bot==='plan8'?[.75]:[.5,.75])
  for (const reach of bot==='plan8'?['cross']:['cross','square'])
    for(let seed=1401;seed<=(bot==='plan8'?1412:1440);seed++) for(const mode of modes){
      cases.push([seed,bot,delta,reach,mode,0]);
      if (bot==='farmer' && delta===.75 && reach==='cross' && ['highest','single','lottery'].includes(mode))
        for (let repeat=1;repeat<=4;repeat++) cases.push([seed,bot,delta,reach,mode,repeat]);
    }

export const living = cases.filter(c=>c[4]==='equal').map(c=>[...c.slice(0,4),'living',0]);
const followup = process.argv.includes('--living');
const queue = followup ? living : cases;
if (!isMainThread) parentPort.on('message', i=>parentPort.postMessage([i,simulate(...queue[i])]));
else if (import.meta.main) {
  const rows=[];
  let next=0, done=0;
  const give=w=>next<queue.length?w.postMessage(next++):w.terminate();
  for(let j=0;j<Math.min(12,availableParallelism());j++){
    const w=new Worker(new URL(import.meta.url),{argv:followup?['--living']:[]});
    w.on('message',([i,r])=>{
      rows[i]=JSON.stringify(r);
      done++;
      if(done%24===0 && done<=96 || done%400===0 || done===queue.length) console.log(done,'/',queue.length);
      if(done===queue.length) writeFileSync(new URL(followup?'living.jsonl':'games.jsonl',import.meta.url),rows.join('\n')+'\n');
      give(w);
    });
    give(w);
  }
}
