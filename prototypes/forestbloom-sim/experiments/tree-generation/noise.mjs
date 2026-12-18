// Null controls: does the score move when the game should not change? node noise.mjs
import { ORIGINAL, evaluate, relScore, treeOf } from './roster.mjs';
import { makeRng } from '../../src/rng.js';
const S = { seeds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] };
const A = ORIGINAL(), base = evaluate(A, S);
const inert = treeOf({ actor: 'tree', when: { on: 'planted' }, reach: { roots: true }, kind: 'snags', do: [{ verb: 'activate' }] }, 'Inert');
const show = (l, p) => { const e = evaluate(p, S); console.log(l.padEnd(22), relScore(e, base).toFixed(3), Object.values(e.perBot).map((b) => Math.round(b.median)).join(' ')); };
console.log('original'.padEnd(22), '1.000', Object.values(base.perBot).map((b) => Math.round(b.median)).join(' '), '(network farmer saver spreader)');
const r = makeRng(5);
for (let i = 0; i < 5; i++) show(`reordered #${i + 1}`, r.shuffle(A));
show('+inert', [...A, inert]);
show('+Oak copy', [...A, structuredClone(A[0])]);
