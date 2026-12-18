// After confirmation, labelled post hoc. Why did R1 never fire in whole games? And does Fig do better on boards with no blight yet?
// ENGINE=guardtrace node fig-value/posthoc.mjs -> posthoc.json
import { writeFileSync } from 'node:fs';
import { makeState, CFG, ROSTERS, startSeason, endSeason, tidy, FOLLOW, POLICY, FIG, CELL, observeCell } from './fv-lib.mjs';
import { load, diff, ci } from './explore.mjs';
const out = {};
for (const r of ['A', 'B', 'D']) for (const p of ['skip', 'farmer']) { const z = { offers: 0, anyBlight: 0, broadBlight: 0, blightAtCell: 0, youngFree: 0, both: 0 };
  for (let seed = 1101; seed <= 1180; seed++) { const s = makeState(seed, { ...CFG }); s.pool = ROSTERS[r](); for (let i = 0; i < 80; i++) { startSeason(s); if (s.hand.some((g) => g.name === FIG)) { z.offers++; const b = [...s.cells.values()].filter((c) => c.snag?.blight); if (b.length) z.anyBlight++; if (b.some((c) => c.snag.tags.includes('broadleaf'))) z.broadBlight++; const c = CELL.sacrifice(s), o = c && observeCell(s, c, new Map()); if (o?.blightHere) z.blightAtCell++; if (o && !o.young) z.youngFree++; if (o?.blightHere && !o.young) z.both++; POLICY[p](s); } FOLLOW.farmer(s); tidy(s); endSeason(s); tidy(s); if (s.stats.runaway) break; } }
  out[`${r} ${p}`] = z; console.log(r, p, JSON.stringify(z)); }
const C = load('fresh-hidden-'), F = (x) => `${x.ratio.toFixed(2)} [${x.CI.map((q) => q.toFixed(2))}] n${x.n}`;
for (const fo of ['farmer', 'aware']) for (const [n, f] of [['no blight on board', (c) => c.obs.blight === 0], ['blight on board', (c) => c.obs.blight > 0], ['first Fig hand of game', (c) => C.find((q) => q.roster === c.roster && q.seed === c.seed) === c]]) for (const b of ['sacrifice', 'safe', 'avoid']) { const I = C.filter((c) => f(c) && c.res[`${fo}:${b}`]); const x = ci(I.map((c) => ({ seed: c.seed, v: diff(c, fo, b, 'skip').m }))); out[`${fo} ${n} ${b}`] = x; console.log(fo, n, b, F(x)); }
writeFileSync(new URL('../results/fig-value/posthoc.json', import.meta.url), JSON.stringify(out, null, 1));
