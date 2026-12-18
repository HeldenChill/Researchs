// Metric audit helpers (2026-12-18 Opus review handoff). Pure functions, no simulation.
export const H = [6, 12, 20];
export const tie = (a, b) => Math.abs(a - b) <= 0.05 * Math.max(Math.abs(a), Math.abs(b), 1);
export const cmp = (a, b) => (tie(a, b) ? 0 : Math.sign(a - b));
// Category of a paired run vector: W L T (unanimous), W+kT / L+kT (one direction plus k ties), X (both signs seen).
export function category(a, b) {
  if (!a || !b || a.length !== b.length) return null;
  const c = a.map((x, k) => cmp(x, b[k]));
  const p = c.filter((x) => x > 0).length, m = c.filter((x) => x < 0).length, t = c.length - p - m;
  if (p && m) return { cat: 'X', p, m, t };
  if (p) return { cat: t ? 'W+T' : 'W', p, m, t };
  if (m) return { cat: t ? 'L+T' : 'L', p, m, t };
  return { cat: 'T', p, m, t };
}
// Existing rule (decisions-analyze cmpV): no opposite sign. Strict: unanimous. Majority: sign of (p - m), ties count 0, needs |p-m| >= 3 of 5.
export const RULES = {
  noOpp: (k) => (k.cat === 'X' ? NaN : k.p ? 1 : k.m ? -1 : 0),
  strict: (k) => (k.cat === 'W' ? 1 : k.cat === 'L' ? -1 : k.cat === 'T' ? 0 : NaN),
  // Exploratory third reading (not proposed as permanent): paired t on log(1+v) differences, 4 df, two-sided 95% (2.776).
  // Unanimous tie -> 0; otherwise directional only when |t| >= 2.776 (zero spread with nonzero mean counts as directional).
  tstat: (k) => { if (k.cat === 'T') return 0; const d = k.d; if (!d) return NaN; const n = d.length, m = d.reduce((a, b) => a + b, 0) / n;
    const sd = Math.sqrt(d.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1)); if (sd === 0) return m ? Math.sign(m) : 0; return Math.abs(m / (sd / Math.sqrt(n))) >= 2.776 ? Math.sign(m) : NaN; },
};
// Value vector of an option at horizon h; null if any continuation is missing (illegal, or the horizon was not reached).
export const vec = (o, h, m = 'at') => { const rs = o.runs ?? [o.res]; if (rs.some((x) => !x || x[m]?.[h] === undefined)) return null; return rs.map((x) => x[m][h]); };
export const missingRuns = (o, h) => (o.runs ?? [o.res]).filter((x) => !x || x.at?.[h] === undefined).length;
// Horizon reversal among comparisons directional (nonzero, not NaN) at both endpoints.
export function horizonFlip(pairs, rule, h0 = 6, h1 = 20) {
  let classified0 = 0, both = 0, flips = 0, eligible = 0;
  const flipped = [];
  for (const p of pairs) {
    if (!p.k[h0]) continue;
    eligible++;
    const x = rule(p.k[h0]);
    if (Number.isNaN(x)) continue;
    classified0++;
    if (!p.k[h1]) continue;
    const y = rule(p.k[h1]);
    if (!x || !y || Number.isNaN(y)) continue;
    both++;
    if (x !== y) { flips++; flipped.push(p.id); }
  }
  return { eligible, classified0, both, flips, conditional: both ? flips / both : null, perEligible: eligible ? flips / eligible : null, flipped };
}
export function makeRng(seed) { let s = seed >>> 0 || 1; return { int: (n) => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s % n; } }; }
export const mean = (xs) => xs.reduce((a, b) => a + b, 0) / (xs.length || 1);
export const qt = (xs, p) => { const a = [...xs].sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(p * a.length))] : NaN; };
// Whole-seed bootstrap of a ratio statistic: fn(listOfSeedGroups) -> number.
export function bootSeeds(groups, fn, B = 1000, seed = 11) {
  const rng = makeRng(seed), xs = [];
  for (let b = 0; b < B; b++) { const g = []; for (let j = 0; j < groups.length; j++) g.push(groups[rng.int(groups.length)]); const v = fn(g); if (v !== null && !Number.isNaN(v)) xs.push(v); }
  return [qt(xs, 0.025), qt(xs, 0.975)];
}
// Read a roster's holdout, merging split files, dropping duplicate seeds (first wins), reporting what happened.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
export function loadRoster(r, tag = 'crn-hold', dir = 'results/decisions') {
  const files = readdirSync(dir).filter((f) => f.startsWith(`${r}-${tag}`) && f.endsWith('.jsonl') && (f === `${r}-${tag}.jsonl` || /^-\d+-\d+\.jsonl$/.test(f.slice(`${r}-${tag}`.length))));
  const bySeed = new Map(), dup = [];
  for (const f of files) for (const l of readFileSync(`${dir}/${f}`, 'utf8').split('\n')) {
    if (!l.trim()) continue; const row = JSON.parse(l);
    if (bySeed.has(row.seed)) { const same = JSON.stringify(bySeed.get(row.seed)) === JSON.stringify(row); dup.push({ seed: row.seed, file: f, identical: same }); continue; }
    bySeed.set(row.seed, row);
  }
  return { files, seeds: [...bySeed.values()].sort((a, b) => a.seed - b.seed), dup };
}
// Cluster-vs-skip pairs: one per (seed, context, card), with category at each horizon.
export function clusterSkipPairs(seeds) {
  const pairs = []; const missing = { 6: 0, 12: 0, 20: 0 };
  for (const s of seeds) s.contexts.forEach((ctx, ci) => {
    const skip = ctx.options.find((o) => !o.card);
    for (const o of ctx.options) {
      if (!o.card || !o.cell.split('+').includes('cluster')) continue;
      const k = {}, mag = {};
      for (const h of H) {
        const a = vec(o, h), b = vec(skip, h);
        if (!a || !b) { missing[h]++; continue; }
        k[h] = { ...category(a, b), d: a.map((x, i) => Math.log1p(Math.max(0, x)) - Math.log1p(Math.max(0, b[i]))) };
        mag[h] = mean(a.map((x, i) => Math.log1p(Math.max(0, x)) - Math.log1p(Math.max(0, b[i]))));
      }
      pairs.push({ id: `${s.seed}/${ctx.season}/${o.card}/${o.src}`, seed: s.seed, season: ctx.season, card: o.card, k, mag });
    }
  });
  return { pairs, missing };
}
