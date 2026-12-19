// Shared pieces for the Soil Language v1 experiments.
import { makeState, placeTree } from '../../src/board.js';
import { CONFIG } from '../../src/config.js';
export const FLAT = { type: 'uniform', m0: 1, p: 0 };
// Reproduce the historical pass 1 fixtures. Pass 2 overrides this for its captured-timing comparisons.
export const V1 = { ...CONFIG, chainMode: 'waves', scoring: 'd', soilModel: 'v1', soilMap: FLAT, soilChargeCaptured: false };
export const state = (extra = {}, seed = 1) => makeState(seed, { ...V1, ...extra });
export const at = (s, x, y) => s.cells.get(`${x},${y}`);
export const CROSS = { range: 1, shape: 'cross' };
// Controlled trees never age out or breed unless a test says so.
export const g = (name, rules, extra = {}) => ({ name, tags: [name], lifespan: 1e9, breedAge: 1e9, breedCooldown: 3, rules: [rules].flat(), ...extra });
export const put = (s, genome, x, y, o) => placeTree(s, structuredClone(genome), x, y, o);
export const add = (amount) => ({ verb: 'add', amount });
export const deposit = (amount) => ({ verb: 'add', amount, to: 'potential' });
export const convert = (amount) => ({ verb: 'convert', amount });
export const transfer = (amount, dir) => ({ verb: 'transfer', amount, dir });
export const wake = { verb: 'activate' };
// Chain of L trees, 10 base each, one waker per link, timer on the first.
export function chain(s, L, x = 1, y = 5) {
  for (let i = 0; i < L; i++) put(s, g(`L${i}`, { when: i ? { on: 'activate' } : { every: 1 }, reach: CROSS, filter: { tags: [`L${i + 1}`] }, do: [add(10), wake] }), x + i, y);
  put(s, g(`L${L}`, []), x + L, y);
}
export const med = (xs) => { const a = [...xs].sort((p, q) => p - q), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
export const r2 = (x) => Math.round(x * 100) / 100;
export const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');
