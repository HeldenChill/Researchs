// Run with Node 24.2+ from experiments/soil-v1.
import { solve } from './small-game.mjs';
import { table } from './lib.mjs';

const rows = [];
for (const delta of [0.25, 0.5, 0.75, 1, 1.25, 1.5]) {
  for (const H of [6, 8, 12, 16, 24]) {
    const cfg = { k: 0.25, delta, H, pPatch: 0 };
    const fertile = solve({ ...cfg, m0: 1.5, pHead: 0 });
    const rich = solve({ ...cfg, m0: 0.5, pHead: 24 });
    const gap = rich.V - fertile.V;
    rows.push([delta, H, fertile.V, fertile.best, rich.V, rich.best, gap,
      gap > 0 ? 'Potential' : gap < 0 ? 'Natural Mult' : 'Tie']);
  }
}
console.log(table(['δ', 'Seasons', 'High M0', 'Order', 'High P', 'Order', 'High P minus high M0', 'Winner'], rows));
