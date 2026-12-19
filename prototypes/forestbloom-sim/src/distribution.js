// Experimental outward transfers. One source, one budget, one snapshot of all destinations.
import { makeRng } from './rng.js';
import { applySoil } from './soil.js';

// distribution = how the budget is divided. The optional among: 'covered' limits who may receive it, for any method.
// Not final gameplay rules: the owner is comparing these.
export const eligibility = ['covered'];
export const distributions = ['equal', 'single', 'highest', 'lottery', 'low', 'covered', 'capacity'];

export function distribute(state, plan, wave) {
  const { cell: source, destinations, tree, step, entry } = plan;
  const mode = step.distribution;
  if (!distributions.includes(mode) || step.dir !== 'out' || !Number.isFinite(step.amount) || step.amount < 0)
    throw new Error('Expected an outward transfer with a distribution and a fixed nonnegative amount');
  const budget = Math.min(step.amount, source.p);
  // An activation that moves nothing leaves one trace entry saying why.
  const nothing = blocked => entry.soil.push({ op: 'transfer', from: `${source.x},${source.y}`, cell: `${source.x},${source.y}`, requested: step.amount, actual: 0, blocked });
  let cells = destinations.filter(c => c !== source), weights;
  // Only converter actions scheduled in this wave. No lookahead into future draws.
  const capacity = new Map();
  if (mode === 'covered' || mode === 'capacity' || step.among) {
    for (const p of wave) if (p.step.verb === 'convert')
      capacity.set(p.cell, (capacity.get(p.cell) ?? 0) + p.amount);
    if (step.among) cells = cells.filter(c => capacity.get(c) > 0);
  }
  if (mode === 'covered' || mode === 'capacity') {
    weights = cells.map(c => mode === 'covered' ? Number(capacity.get(c) > 0) : (capacity.get(c) ?? 0));
  } else {
    weights = cells.map(c => mode === 'equal' || mode === 'single' ? 1 : 1 / (1 + c.p));
  }
  if (mode === 'highest') {
    const best = Math.max(...weights);
    weights = weights.map(w => Number(w === best));
  }
  const total = weights.reduce((a, b) => a + b, 0);
  if (!total) return nothing('no destination');
  if (!budget) return nothing(step.amount ? 'no stock' : 'zero budget');
  // The share is cut to the stock before it is sent, so no cell is favoured. The trace keeps the share of the full request.
  const send = (c, amount, share) => entry.soil.push({ ...applySoil(state, tree, step, c, amount), requested: share });
  if (mode === 'single' || mode === 'highest' || mode === 'lottery') {
    // Separate, cloneable random stream so tie breaks cannot change the next hand.
    const rng = makeRng(state.distributionRng ?? state.cfg.distributionSeed ?? state.soilSeed);
    let draw = rng.next() * total;
    state.distributionRng = rng.state();
    for (let i = 0; i < cells.length; i++) {
      draw -= weights[i];
      if (draw < 0) return send(cells[i], budget, step.amount);
    }
  } else {
    for (let i = 0; i < cells.length; i++) if (weights[i] > 0) send(cells[i], budget * weights[i] / total, step.amount * weights[i] / total);
  }
}
