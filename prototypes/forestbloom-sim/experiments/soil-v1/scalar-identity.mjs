// Scalar regression check: hashes full games so two checkouts can be compared.
// Run: node scalar-identity.mjs <path to a src folder>
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const at = (f) => import(pathToFileURL(resolve(process.argv[2], f)).href);
const { makeState } = await at('board.js'), { startSeason, endSeason } = await at('economy.js'), { ECONOMY_CFG } = await at('economy-run.js'), { BOTS } = await at('bots.js');
const h = createHash('sha256');
let n = 0;
for (const scoring of ['today', 'cs1', 'd']) for (const bot of ['farmer', 'network', 'spreader', 'saver', 'scorer']) for (let seed = 1; seed <= 4; seed++) {
  const s = makeState(seed, { ...ECONOMY_CFG, scoring });
  for (let i = 0; i < 40; i++) { startSeason(s); BOTS[bot](s); endSeason(s); }
  h.update(JSON.stringify([s.vitality, s.rng.state(), [...s.cells.values()].map((c) => [c.soil, c.tree?.genome.name, c.snag])])); n++;
}
console.log(n, 'games', h.digest('hex'));
