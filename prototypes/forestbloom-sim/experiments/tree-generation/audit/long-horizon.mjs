// Diagnostic only (not a rule change): is spread's 0.78 a horizon artefact? Same policies, F2r3, game length 80 / 120 / 160
// seasons via a cfg copy (CFG itself untouched), fresh reserved seeds 401-430 (never used before).
// ENGINE=guardtrace node audit/long-horizon.mjs F2r3 401-430
import { writeFileSync } from 'node:fs';
const { CFG } = await import('../roster.mjs');
const { STUDY } = await import('../rosters.mjs');
const root = '../variants/guardtrace/';
const { makeState, canPlace } = await import(root + 'board.js');
const { startSeason, endSeason } = await import(root + 'economy.js');
const { POLICIES } = await import('../policies.mjs');
const { tidy } = await import('../decisions.mjs');
const r = process.argv[2], [lo, hi] = process.argv[3].split('-').map(Number), marks = [80, 120, 160];
const L = (v) => Math.log1p(Math.max(0, v)), mean = (x) => x.reduce((a, b) => a + b, 0) / x.length;
const res = {};
for (const p of ['cluster', 'spread', 'sacrifice']) {
  res[p] = [];
  for (let seed = lo; seed <= hi; seed++) {
    const s = makeState(seed, { ...CFG, years: 40 }); s.pool = structuredClone(STUDY[r]());
    const at = {}; let end = 'complete';
    for (let i = 0; i < 160; i++) { startSeason(s); POLICIES[p](s); tidy(s); endSeason(s); tidy(s); if (marks.includes(i + 1)) at[i + 1] = s.vitality; if (s.stats.runaway) { end = 'guard@' + i; break; } }
    for (const m of marks) at[m] ??= s.vitality;
    res[p].push({ seed, at, end, trees: s.trees.length, legal: [...s.cells.values()].filter((c) => canPlace(s, c.x, c.y)).length });
  }
}
for (const m of marks) console.log(r, `season ${m}:`, ['cluster', 'spread', 'sacrifice'].map((p) => `${p} gm ${Math.exp(mean(res[p].map((x) => L(x.at[m])))).toFixed(0)}`).join(' | '), '| spread>cluster', res.spread.filter((x, i) => x.at[m] > res.cluster[i].at[m]).length, '/', res.spread.length);
console.log('guard', Object.fromEntries(Object.entries(res).map(([p, v]) => [p, v.filter((x) => x.end !== 'complete').length])), 'spread legal@160 median', res.spread.map((x) => x.legal).sort((a, b) => a - b)[res.spread.length >> 1]);
writeFileSync(new URL(`../results/audit/long-horizon-${r}.json`, import.meta.url), JSON.stringify(res));
