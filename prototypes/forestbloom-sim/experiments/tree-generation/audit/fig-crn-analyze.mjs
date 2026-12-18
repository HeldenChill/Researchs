// node audit/fig-crn-analyze.mjs -> results/audit/fig-crn-summary.json
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { category, mean, bootSeeds } from './lib.mjs';
const L = (v) => Math.sign(v) * Math.log1p(Math.abs(v)), out = {};
const CMP = [['farmer:sacrifice', 'farmer:skip'], ['farmer:safe', 'farmer:skip'], ['farmer:avoid', 'farmer:skip'], ['farmer:sacrifice', 'farmer:avoid'], ['farmer:safe', 'farmer:avoid'],
  ['aware:sacrifice', 'aware:skip'], ['aware:safe', 'aware:skip'], ['aware:avoid', 'aware:skip'], ['aware:safe', 'aware:avoid'], ['aware:sacrifice', 'aware:avoid']];
for (const set of ['explore', 'confirm']) for (const r of ['A', 'B', 'D']) {
  const f = new URL(`../results/audit/fig-crn-${set}-${r}.jsonl`, import.meta.url); if (!existsSync(f)) continue;
  const rows = readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l)), o = out[`${set}-${r}`] = { seeds: rows.length, contexts: rows.reduce((a, x) => a + x.contexts.length, 0), cmp: {}, examples: {} };
  console.log(`\n${set} ${r} seeds ${o.seeds} contexts ${o.contexts}`);
  for (const [a, b] of CMP) for (const h of [6, 12, 20]) {
    let inelig = 0, missing = 0; const items = [];
    for (const s of rows) for (const c of s.contexts) {
      const A = c.res[a], B = c.res[b]; if (!A || !B) { inelig++; continue; }
      const x = A.map((q) => q.at[h]), y = B.map((q) => q.at[h]); if ([...x, ...y].some((v) => v === undefined)) { missing++; continue; }
      items.push({ seed: s.seed, season: c.season, hand: c.hand, m: mean(x.map((v, k) => L(v) - L(y[k]))), cat: category(x, y).cat, x, y, young: mean(A.map((q) => q.youngKills)), old: mean(A.map((q) => q.oldKills)) });
    }
    const groups = rows.map((s) => items.filter((i) => i.seed === s.seed)), st = (g) => { const z = g.flat(); return z.length ? mean(z.map((i) => i.m)) : null; };
    const cats = { W: 0, 'W+T': 0, T: 0, 'L+T': 0, L: 0, X: 0 }; for (const i of items) cats[i.cat]++;
    o.cmp[`${a} vs ${b} @${h}`] = { n: items.length, ineligible: inelig, missing, ratio: Math.exp(st(groups)), CI: bootSeeds(groups, st).map(Math.exp), cats, youngKillsA: mean(items.map((i) => i.young)), oldKillsA: mean(items.map((i) => i.old)) };
    const v = o.cmp[`${a} vs ${b} @${h}`];
    if (h === 12) { console.log(`${a} vs ${b}`.padEnd(34), `n${v.n} inel${inelig} miss${missing} ratio ${v.ratio.toFixed(2)} [${v.CI.map((q) => q.toFixed(2))}]`, JSON.stringify(cats));
      if (b.endsWith('skip')) { const s = [...items].sort((p, q) => q.m - p.m); o.examples[`${a} vs ${b}`] = { best: s.filter((i) => i.cat === 'W').slice(0, 3), worst: s.filter((i) => i.cat === 'L').slice(-3) }; } }
  }
}
writeFileSync(new URL('../results/audit/fig-crn-summary.json', import.meta.url), JSON.stringify(out, null, 1));
