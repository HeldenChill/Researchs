// Winner's-curse check: contexts where a Fig play beat skip without any losing run (W or W+T at 12 seasons), re-judged on
// 20 fresh continuation seeds. ENGINE=guardtrace node audit/fig-winners.mjs -> results/audit/fig-winners.json
import { readFileSync, writeFileSync } from 'node:fs';
import { category, mean } from './lib.mjs';
const { CFG } = await import('../roster.mjs'); const { ROSTERS } = await import('../rosters.mjs');
const { makeState } = await import('../variants/guardtrace/board.js'); const { startSeason, endSeason } = await import('../variants/guardtrace/economy.js'); const { BOTS } = await import('../variants/guardtrace/bots.js');
const { rollout, FOLLOW, FIRST, tidy } = await import('./fig-crn.mjs');
const L = (v) => Math.sign(v) * Math.log1p(Math.abs(v)), N = 20, all = [];
for (const set of ['explore', 'confirm']) for (const r of ['A', 'B', 'D']) for (const l of readFileSync(new URL(`../results/audit/fig-crn-${set}-${r}.jsonl`, import.meta.url), 'utf8').trim().split('\n')) {
  const row = JSON.parse(l), want = new Map();
  for (const c of row.contexts) for (const f of ['farmer', 'aware']) for (const b of ['sacrifice', 'safe']) {
    const A = c.res[`${f}:${b}`], B = c.res[`${f}:skip`]; if (!A) continue;
    const x = A.map((q) => q.at[12]), y = B.map((q) => q.at[12]); if ([...x, ...y].some((v) => v === undefined)) continue;
    if (['W', 'W+T'].includes(category(x, y).cat)) { if (!want.has(c.season)) want.set(c.season, []); want.get(c.season).push({ f, b, first: mean(x.map((v, k) => L(v) - L(y[k]))), hand: c.hand, trees: c.trees }); }
  }
  if (!want.size) continue;
  const s = makeState(row.seed, { ...CFG }); s.pool = ROSTERS[r]();
  for (let i = 0; i <= Math.max(...want.keys()); i++) {
    startSeason(s);
    for (const w of want.get(i) ?? []) {
      const d = Array.from({ length: N }, (_, k) => { const cs = 900000000 + row.seed * 10000 + i * 100 + k, a = rollout(s, FIRST[w.b], FOLLOW[w.f], cs).at[12], b = rollout(s, FIRST.skip, FOLLOW[w.f], cs).at[12]; return a === undefined || b === undefined ? null : L(a) - L(b); }).filter((x) => x !== null);
      const m = mean(d), se = Math.sqrt(mean(d.map((x) => (x - m) ** 2)) / (d.length - 1));
      all.push({ set, roster: r, seed: row.seed, season: i, follower: w.f, branch: w.b, hand: w.hand, trees: w.trees, firstRatio: Math.exp(w.first), n: d.length, freshRatio: Math.exp(m), t: se ? m / se : null });
    }
    BOTS.farmer(s); tidy(s); endSeason(s); tidy(s);
  }
}
writeFileSync(new URL('../results/audit/fig-winners.json', import.meta.url), JSON.stringify(all, null, 1));
const held = all.filter((x) => x.t > 2.09);
console.log('winning cases', all.length, 'distinct contexts', new Set(all.map((x) => `${x.roster}${x.seed}/${x.season}`)).size, '| fresh ratio > 1:', all.filter((x) => x.freshRatio > 1).length, '| t > 2.09:', held.length, 'distinct', new Set(held.map((x) => `${x.roster}${x.seed}/${x.season}`)).size, '| t < -2.09:', all.filter((x) => x.t < -2.09).length);
for (const x of held.sort((a, b) => b.t - a.t).slice(0, 8)) console.log(x.set, x.roster, 'seed', x.seed, 'season', x.season, x.follower, x.branch, 'trees', x.trees, 'hand', x.hand.join('/'), 'first', x.firstRatio.toFixed(2), 'fresh', x.freshRatio.toFixed(2), 't', x.t.toFixed(1));
