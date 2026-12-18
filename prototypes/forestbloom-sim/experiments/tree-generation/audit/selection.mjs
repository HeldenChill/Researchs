// Section 2 hindsight audit: best/worst picked and judged on the same rollouts vs pre-specified cluster-vs-spread vs
// split-sample (pick on runs 0-2, judge on runs 3-4). node audit/selection.mjs -> results/audit/selection.json
import { writeFileSync } from 'node:fs';
import { loadRoster, vec, category, RULES, mean, bootSeeds } from './lib.mjs';
const names = 'F2r3,F2r2,F4r2,A,B,A16,E'.split(','), h = +(process.argv[2] ?? 20);
const L = (v) => Math.log1p(Math.max(0, v)), sc = (v) => mean(v.map(L));
const out = {};
for (const r of names) {
  const { seeds } = loadRoster(r);
  const rows = { same: [], fixed: [], split: [] };
  for (const s of seeds) for (const ctx of s.contexts) for (const cd of new Set(ctx.options.filter((o) => o.card).map((o) => o.card))) {
    const opts = ctx.options.filter((o) => o.card === cd && vec(o, h)); if (opts.length < 3) continue;
    const V = opts.map((o) => vec(o, h));
    const bi = V.reduce((b, v, i) => (sc(v) > sc(V[b]) ? i : b), 0), wi = V.reduce((b, v, i) => (sc(v) < sc(V[b]) ? i : b), 0);
    if (bi !== wi) for (const n of ['noOpp', 'strict']) rows.same.push({ seed: s.seed, n, v: RULES[n](category(V[bi], V[wi])) });
    const c = opts.findIndex((o) => o.cell.split('+').includes('cluster')), p = opts.findIndex((o) => o.cell.split('+').includes('spread'));
    if (c >= 0 && p >= 0 && c !== p) for (const n of ['noOpp', 'strict']) rows.fixed.push({ seed: s.seed, n, v: RULES[n](category(V[c], V[p])) });
    // split: choose on runs 0-2, evaluate on runs 3-4 (2 runs, so strict = both agree).
    const a = V.map((v) => v.slice(0, 3)), b = V.map((v) => v.slice(3));
    const b2 = a.reduce((x, v, i) => (sc(v) > sc(a[x]) ? i : x), 0), w2 = a.reduce((x, v, i) => (sc(v) < sc(a[x]) ? i : x), 0);
    if (b2 !== w2) for (const n of ['noOpp', 'strict']) rows.split.push({ seed: s.seed, n, v: RULES[n](category(b[b2], b[w2])), same: RULES[n](category(V[b2].slice(0, 3), V[w2].slice(0, 3))) });
  }
  const R = out[r] = {};
  for (const [k, xs] of Object.entries(rows)) for (const n of ['noOpp', 'strict']) {
    const ys = xs.filter((x) => x.n === n), groups = seeds.map((s) => ys.filter((y) => y.seed === s.seed));
    const f = (g) => { const a = g.flat(); return a.length ? a.filter((y) => y.v === 1).length / a.length : null; };
    const rev = (g) => { const a = g.flat(); return a.length ? a.filter((y) => y.v === -1).length / a.length : null; };
    R[`${k}_${n}`] = { n: ys.length, matters: f(groups), CI: bootSeeds(groups, f), reversed: rev(groups) };
  }
  console.log(r, `h${h}`, Object.entries(R).map(([k, v]) => `${k} ${(v.matters * 100).toFixed(0)}% [${(v.CI[0] * 100).toFixed(0)},${(v.CI[1] * 100).toFixed(0)}] rev ${(v.reversed * 100).toFixed(0)}% n${v.n}`).join(' | '));
}
writeFileSync(new URL(`../results/audit/selection-h${h}.json`, import.meta.url), JSON.stringify(out, null, 1));
