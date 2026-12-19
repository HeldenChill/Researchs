// Generations on one site: a scorer is replanted every time it dies, a converter serves the site. Run: node inherit.mjs
import { state, at, g, put, add, convert, CROSS, r2, table } from './lib.mjs';
import { runSeason } from '../../src/season.js';
const LIFE = 8, SEASONS = 96;
// cutAge: the player replaces the tree at this age through a remover neighbour (null = natural death).
function run({ legacy, yieldY = 0.5, cutAge = null, delta = 0.25, seasons = SEASONS }) {
  const s = state({ soilDelta: delta, soilEarlyYield: yieldY, snagRot: 1 });
  const tree = g('S', { when: { every: 1 }, reach: CROSS, filter: { tags: ['D'] }, do: [add(10)] }, { lifespan: LIFE, legacy });
  put(s, g('D', []), 6, 5); put(s, g('K', { when: { every: 1 }, reach: CROSS, filter: { tags: ['S'] }, do: [convert(99)] }), 5, 4);
  let gens = 0; const byGen = [];
  for (let t = 0; t < seasons; t++) {
    const c = at(s, 5, 5);
    if (!c.tree && !c.snag) { put(s, tree, 5, 5); gens++; byGen.push(0); }
    const b = s.vitality;
    if (cutAge !== null && c.tree?.age === cutAge) { put(s, g('X', { when: { every: 1 }, reach: CROSS, filter: { tags: ['S'] }, do: [{ verb: 'change', op: 'remove' }] }), 5, 6); }
    runSeason(s, null);
    const x = at(s, 5, 6); if (x.tree) { x.tree = null; s.trees = s.trees.filter((q) => q.genome.name !== 'X'); }
    byGen[gens - 1] += s.vitality - b;
  }
  return { V: s.vitality, gens, byGen, L: s.stats.soil };
}
console.log(`## I1 Natural death, ${SEASONS} seasons, life ${LIFE}\n`);
console.log(table(['Legacy', 'δ', 'Generations', 'V', 'V of generations 1 to 5', 'Potential from deaths'], [0, 4, 8, 16].flatMap((legacy) => [0, 0.25].map((delta) => { const r = run({ legacy, delta }); return [legacy, delta, r.gens, r2(r.V), r.byGen.slice(0, 5).map(r2).join(', '), r2(r.L.deathDeposited)]; }))));
console.log('\n## I2 Early removal, legacy 8, δ 0.25 (free remover, so this favours sacrifice)\n');
console.log(table(['Removed at age', 'Early yield', 'Trees planted', 'V', 'Potential from deaths'], [[null, 0.5], ...[2, 4, 6].flatMap((a) => [0, 0.5, 1].map((y) => [a, y]))].map(([cutAge, yieldY]) => { const r = run({ legacy: 8, cutAge, yieldY }); return [cutAge ?? 'natural', cutAge === null ? '' : yieldY, r.gens, r2(r.V), r2(r.L.deathDeposited)]; })));
