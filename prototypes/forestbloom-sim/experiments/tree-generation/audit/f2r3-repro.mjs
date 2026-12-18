// Section 1: reproduce the F2r3 horizon discrepancy from existing jsonl. node audit/f2r3-repro.mjs
import { writeFileSync } from 'node:fs';
import { loadRoster, clusterSkipPairs, horizonFlip, RULES } from './lib.mjs';
const { seeds, dup } = loadRoster('F2r3');
const { pairs, missing } = clusterSkipPairs(seeds);
const at6 = pairs.filter((p) => p.k[6]).length;
const out = { seeds: seeds.length, dup, comparisonsAt6: at6, missing };
for (const [n, r] of Object.entries(RULES)) out[n] = horizonFlip(pairs, r);
const strictIds = new Set(out.strict.flipped);
out.flipsDroppedByStrict = out.noOpp.flipped.filter((id) => !strictIds.has(id)).map((id) => { const p = pairs.find((q) => q.id === id); return { id, at6: p.k[6], at20: p.k[20] }; });
writeFileSync('results/audit/f2r3-repro.json', JSON.stringify(out, null, 1));
for (const n of Object.keys(RULES)) { const x = out[n]; console.log(n, 'eligible', x.eligible, 'classified6', x.classified0, 'both', x.both, 'flips', x.flips, 'cond', (x.conditional * 100).toFixed(1) + '%', 'perEligible', (x.perEligible * 100).toFixed(2) + '%'); }
console.log('seeds', seeds.length, 'dup', dup.length, 'missing', missing);
const cnt = {}; for (const f of out.flipsDroppedByStrict) { const key = f.at6.cat + '->' + f.at20.cat; cnt[key] = (cnt[key] ?? 0) + 1; } console.log('dropped flips by category', cnt);
