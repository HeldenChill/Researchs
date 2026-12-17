// Prints replayable action sequences of the best legal builds: node reach-replay.mjs <seasons> <config> <wide|deep|any> [local]
import { readFileSync } from 'node:fs';
import { legalRun, dealHands, peak } from './reach-lib.mjs';
const [T, c, cls] = [+process.argv[2], process.argv[3], process.argv[4]];
const local = process.argv[5] === 'local', file = local ? 'legal-local' : 'legal';
const w = JSON.parse(readFileSync(`reach-results/${file}.json`)).p2.filter((o) => o.b.T === T && o.config === c && o.cls === cls && o.met).reduce((a, b) => (b.holdMean > a.holdMean ? b : a));
const g = legalRun(c, w.g.map((q) => q.filter((a) => !a.off)), dealHands(w.seed, T), 101, { maxPlace: w.b.P, maxSeeds: w.b.S, extra: local ? { localListen: true } : {} }), r = peak(g.rs, cls);
const v = (x) => Math.round(x).toLocaleString('en-US'), by = {};
for (const e of r.log) (by[e.depth] ??= {})[e.name] = (by[e.depth][e.name] ?? 0) + 1;
console.log(`### ${c}${local ? ' with adjacent-only listening' : ''}, ${cls}, ${T} seasons (hand seed ${w.seed}, engine seed 101)\n`);
console.log(`Peak in season ${r.season + 1}: ${v(r.P)} points x ${r.B.toFixed(2)} = ${v(r.V)}. ${r.depth} steps, ${r.fires} fires, ${r.trees.size} distinct trees, ${r.remote} remote hearings. Without Elder-caused fires: ${v(r.V * (1 - r.elderShare))}.\n`);
console.log('Fires per step: ' + Object.entries(by).map(([d, o]) => `${d}: ${Object.entries(o).map(([n, k]) => `${n} ${k}`).join(', ')}`).join(' / ') + '\n');
console.log('Placements, `season: tree x,y` (seeds paid): ' + g.played.filter((p) => p.q <= r.season).map((p) => `${p.q + 1}: ${p.n} ${p.x},${p.y}${p.pay ? ` (${p.pay})` : ''}`).join('; ') + '\n');
