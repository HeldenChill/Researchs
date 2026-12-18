// Phase 2: leave-one-out for every tree of A, B, D, E. ENGINE=guard node --max-old-space-size=8192 run-loo.mjs
// Retained = geometric-mean Vitality of the roster with tree i replaced by Inert, divided by the roster's own.
// Noise band = the same ratio for 6 reorderings of the full roster (ordering changes draws only).
import { writeFileSync } from 'node:fs';
import { evaluate, relScore, ENGINE } from './roster.mjs';
import { ROSTERS, withoutIndex, textOf } from './rosters.mjs';
import { makeRng } from '../../src/rng.js';

const OPT = { seeds: Array.from({ length: 30 }, (_, i) => i + 1) };
const log = (...a) => console.error(new Date().toISOString().slice(11, 19), ...a);
const out = { engine: ENGINE, seeds: '1-30', bots: 'network farmer saver spreader', rosters: {} };
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
const save = () => writeFileSync('results/loo.json', JSON.stringify(out, null, 1));

for (const [name, make] of Object.entries(ROSTERS)) {
  const pool = make();
  const full = evaluate(pool, OPT);
  const rng = makeRng(777);
  const band = [];
  for (let k = 0; k < 6; k++) band.push(relScore(evaluate(rng.shuffle(pool), OPT), full));
  const R = out.rosters[name] = { trees: pool.map((t) => ({ name: t.name, text: textOf(t) })), full: strip(full), band: [Math.min(...band), Math.max(...band)], loo: [] };
  log(name, 'band', R.band.map((x) => x.toFixed(3)).join('..'), 'effective', full.effective.toFixed(2), 'runaways', full.runaways);
  const gTot = sum(full.gain), fTot = sum(full.fires);
  for (let i = 0; i < pool.length; i++) {
    const ev = evaluate(withoutIndex(pool, i), OPT);
    const retained = relScore(ev, full);
    const perBot = Object.fromEntries(Object.keys(full.perBot).map((b) => [b, Math.exp(ev.perBot[b].logMean - full.perBot[b].logMean)]));
    const t = pool[i].name;
    const row = { tree: t, text: textOf(pool[i]), retained, perBot, directShare: (full.gain[t] ?? 0) / gTot, fireShare: (full.fires[t] ?? 0) / fTot,
      planted: full.planted[t] ?? 0, ...strip(ev) };
    row.outsideBand = retained < R.band[0] || retained > R.band[1];
    R.loo.push(row);
    save();
    log(name, t.padEnd(14), 'retained', retained.toFixed(3), 'direct', (row.directShare * 100).toFixed(1) + '%', 'eff', ev.effective.toFixed(2), 'runaways', ev.runaways);
  }
}
save();
log('done');

function strip(ev) {
  const { perSeed, ...rest } = ev;
  return { ...rest, perSeedVitality: perSeed.map((p) => [p.bot[0], p.seed, Math.round(p.vitality), p.runaway ? 1 : 0]) };
}
