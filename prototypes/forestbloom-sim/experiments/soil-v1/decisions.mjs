// Midgame decisions on the mapped land, extended roster. For each state every card is tried on every candidate cell and the
// board runs on h seasons without further planting (same random stream for every option). Run: node decisions.mjs <seed> > out
// Compares the choice with the same board where the soil is hidden from the rollout (M0 1, no Mc, no P).
import { readFileSync } from 'node:fs';
import { makeState } from '../../src/board.js';
import { startSeason, endSeason, placeStep } from '../../src/economy.js';
import { ECONOMY_CFG } from '../../src/economy-run.js';
import { BOTS } from '../../src/bots.js';
import { cloneState, candidates } from '../../src/agent.js';
import { EXAMPLES } from '../../src/soil-examples.js';
import { table, med, r2 } from './lib.mjs';
const HS = [1, 4, 8, 16], SOIL = new Set([...EXAMPLES.map((e) => e.name)]);
if (process.argv[2] === 'sum') {
  const R = process.argv.slice(3).flatMap((f) => readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l))), pc = (x) => `${Math.round(100 * x)}%`, mean = (a) => a.reduce((p, q) => p + q, 0) / a.length;
  console.log(`${R.length / HS.length} states\n`);
  console.log(table(['Seasons looked ahead', 'Best card is a soil tree', 'Best cell changes when soil is shown (same card)', 'Best card changes when soil is shown', 'Median loss from ignoring soil', 'Loss over 5%', 'Best soil tree against best other tree (median ratio)'],
    HS.map((h) => { const S = R.filter((r) => r.h === h && r.best > 0); return [h, pc(mean(S.map((r) => +r.soilBest))), pc(mean(S.map((r) => r.cellChange))), pc(mean(S.map((r) => +r.cardChange))), `${r2(100 * med(S.map((r) => r.loss)))}%`, pc(mean(S.map((r) => +(r.loss > 0.05)))), r2(med(S.map((r) => r.soilRatio)))]; })));
  for (const h of HS) { const n = {}; R.filter((r) => r.h === h).forEach((r) => (n[r.card] = (n[r.card] ?? 0) + 1)); console.log(`\nBest card at ${h}: ${Object.entries(n).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ')}`); }
} else {
  const seed = Number(process.argv[2]), s = makeState(seed, { ...ECONOMY_CFG, scoring: 'd', soilModel: 'v1', soilChargeCaptured: false, snagRot: 4 });
  s.pool.push(...structuredClone(EXAMPLES));
  for (let t = 0; t <= 40; t++) {
    if ([10, 20, 40].includes(t)) {
      const hidden = cloneState(s); for (const c of hidden.cells.values()) Object.assign(c, { m0: 1, mc: 0, p: 0 });
      const cells = candidates(s, 6), value = (from, card, c) => { const q = cloneState(from), b = q.vitality, out = {}; placeStep(q, structuredClone(card), c.x, c.y); for (let i = 1; i <= 16; i++) { endSeason(q); if (HS.includes(i)) out[i] = q.vitality - b; } return out; };
      const opts = s.pool.flatMap((card) => cells.map((c) => ({ card: card.name, cell: `${c.x},${c.y}`, real: value(s, card, c), blind: value(hidden, card, c) })));
      const top = (list, k, h) => list.reduce((a, b) => (b[k][h] > a[k][h] ? b : a));
      for (const h of HS) {
        const best = top(opts, 'real', h), blind = top(opts, 'blind', h), names = [...new Set(opts.map((o) => o.card))];
        const moved = names.filter((n) => { const L = opts.filter((o) => o.card === n), a = top(L, 'real', h), b = top(L, 'blind', h); return a.real[h] > b.real[h] + 1e-9; }).length / names.length; // ties do not count as a change
        const bs = top(opts.filter((o) => SOIL.has(o.card)), 'real', h), bo = top(opts.filter((o) => !SOIL.has(o.card)), 'real', h);
        console.log(JSON.stringify({ seed, t, h, card: best.card, best: best.real[h], soilBest: SOIL.has(best.card), cardChange: blind.card !== best.card && best.real[h] > blind.real[h], cellChange: moved, loss: best.real[h] > 0 ? 1 - blind.real[h] / best.real[h] : 0, soilRatio: bs.real[h] / (bo.real[h] || 1) }));
      }
    }
    startSeason(s); BOTS.farmer(s); endSeason(s);
  }
}
