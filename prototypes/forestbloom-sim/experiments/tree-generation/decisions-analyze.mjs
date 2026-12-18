// node decisions-analyze.mjs <tag> [rosters]  : summary of results/decisions/<roster>-<tag>.jsonl -> results/decisions/summary-<tag>.json
// Definitions fixed in splits.json and here before the holdout run. Tie: |a-b| <= 5% of max(|a|,|b|,1).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { makeRng } from '../../src/rng.js';
const tag = process.argv[2] ?? 'sel';
const names = (process.argv[3] ?? 'F2r3,A,F2r2,F4r2,E,B,A16').split(',');
const H = [6, 12, 20];
const tie = (a, b) => Math.abs(a - b) <= 0.05 * Math.max(Math.abs(a), Math.abs(b), 1);
const cmp = (a, b) => (tie(a, b) ? 0 : Math.sign(a - b));
const L = (v) => Math.log(1 + Math.max(0, v));
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / (xs.length || 1);
const q = (xs, p) => { const a = [...xs].sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(p * a.length))] : NaN; };
const ent = (counts) => { const v = Object.values(counts), t = v.reduce((a, b) => a + b, 0); return t ? Math.exp(-v.reduce((a, x) => a + (x ? (x / t) * Math.log(x / t) : 0), 0)) : 0; };
// Seed bootstrap of a per-seed list of 0/1 (or numeric) items: mean and 95% interval.
function boot(bySeed) {
  const all = bySeed.flat(), rng = makeRng(7), xs = [];
  for (let k = 0; k < 1000; k++) { const v = []; for (let j = 0; j < bySeed.length; j++) v.push(...bySeed[rng.int(bySeed.length)]); if (v.length) xs.push(mean(v)); }
  return { n: all.length, mean: mean(all), ci95: [q(xs, 0.025), q(xs, 0.975)] };
}
// Options carry res (one rollout on the game RNG) or runs (K common-random-number rollouts). vec = values per run.
const vec = (o, h, m = 'at') => { const rs = o.runs ?? [o.res]; if (rs.some((x) => !x || x[m][h] === undefined)) return null; return rs.map((x) => x[m][h]); };
const score = (v) => mean(v.map(L));
// Paired decision: +1 / -1 only if no continuation disagrees; 0 if every continuation ties; NaN = noise (signs disagree).
const cmpV = (a, b) => { const c = a.map((x, k) => cmp(x, b[k])); if (c.every((x) => x === 0)) return 0; if (c.every((x) => x >= 0)) return 1; if (c.every((x) => x <= 0)) return -1; return NaN; };
const flip = (signs) => { const n = signs.length, p = signs.filter((x) => x > 0).length / n, m = signs.filter((x) => x < 0).length / n; return { n, pPlus: p, pMinus: m, flip: 2 * Math.min(p, m) }; };

const out = {};
for (const r of names) {
  const file = `results/decisions/${r}-${tag}.jsonl`;
  if (!existsSync(file)) continue;
  const seeds = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  const R = out[r] = { seeds: seeds.length, contexts: 0, shortSeeds: seeds.filter((s) => s.contexts.length < 10).map((s) => [s.seed, s.contexts.length, s.truncatedAt]), byH: {} };
  R.contexts = seeds.reduce((a, s) => a + s.contexts.length, 0);
  let illegal = 0, truncated = 0;
  for (const s of seeds) for (const c of s.contexts) for (const o of c.options) { const rs = o.runs ?? [o.res]; if (rs.some((x) => !x)) illegal++; else if (rs.some((x) => x.end !== 'complete')) truncated++; }
  R.excludedOptions = { illegal, truncated };
  for (const h of H) {
    const val = (o, m = 'at') => vec(o, h, m);
    let noise = { plant: 0, cell: 0, card: 0, n: 0 };
    const A = [], Apeak = [], B = [], Bmag = [], C = [], skipBest = [], bestTag = {}, bestCard = {}, cardSigns = {}, cellSigns = {}, nOpts = [];
    for (const s of seeds) {
      const a = [], ap = [], b = [], bm = [], c = [], sb = [];
      for (const ctx of s.contexts) {
        const skip = ctx.options.find((o) => !o.card), sv = val(skip), spv = val(skip, 'peak');
        if (sv === null) continue;
        noise.n++;
        const cards = [...new Set(ctx.options.filter((o) => o.card).map((o) => o.card))];
        const perCard = [];
        for (const cd of cards) {
          const opts = ctx.options.filter((o) => o.card === cd && val(o) !== null);
          if (!opts.length) continue;
          const clus = opts.find((o) => o.cell.split('+').includes('cluster')), spr = opts.find((o) => o.cell.split('+').includes('spread'));
          const best = opts.reduce((x, y) => (score(val(y)) > score(val(x)) ? y : x)), worst = opts.reduce((x, y) => (score(val(y)) < score(val(x)) ? y : x));
          perCard.push({ cd, best: val(best) });
          // A: plant vs skip, at the fixed cluster cell (policy-free) ; peak version separately.
          if (clus) { const k = cmpV(val(clus), sv); if (Number.isNaN(k)) noise.plant++; else { a.push(k); (cardSigns[cd] ??= []).push(k); } const kp = cmpV(val(clus, 'peak'), spv); if (!Number.isNaN(kp)) ap.push(kp); }
          // B: placement among legal cells matters (best vs worst not tied), and log gap.
          if (opts.length >= 2 && best !== worst) { const k = cmpV(val(best), val(worst)); if (Number.isNaN(k)) noise.cell++; else { b.push(k === 0 ? 0 : 1); if (k) bump(bestTag, best.cell.split('+')[0]); } bm.push(score(val(best)) - score(val(worst))); }
          if (clus && spr && clus !== spr) { const k = cmpV(val(clus), val(spr)); if (!Number.isNaN(k)) (cellSigns[cd] ??= []).push(k); }
        }
        if (perCard.length >= 2) { const hi = perCard.reduce((x, y) => (score(y.best) > score(x.best) ? y : x)), lo = perCard.reduce((x, y) => (score(y.best) < score(x.best) ? y : x)); const k = cmpV(hi.best, lo.best); if (Number.isNaN(k)) noise.card++; else c.push(k === 0 ? 0 : 1); }
        if (perCard.length) {
          const top = perCard.reduce((x, y) => (score(y.best) > score(x.best) ? y : x)), k = cmpV(sv, top.best);
          if (!Number.isNaN(k)) { sb.push(k >= 0 ? 1 : 0); bump(bestCard, k > 0 ? '(skip)' : top.cd); } // skipping at least as good as the best observed placement
        }
        nOpts.push(ctx.options.length);
      }
      A.push(a.map((x) => (x > 0 ? 1 : 0))); Apeak.push(ap.map((x) => (x > 0 ? 1 : 0))); B.push(b); Bmag.push(bm); C.push(c); skipBest.push(sb);
    }
    const cardFlips = Object.fromEntries(Object.entries(cardSigns).filter(([, v]) => v.length >= 5).map(([k, v]) => [k, flip(v)]));
    const cellFlips = Object.fromEntries(Object.entries(cellSigns).filter(([, v]) => v.length >= 5).map(([k, v]) => [k, flip(v)]));
    const allA = A.flat().length, signs = Object.values(cardSigns).flat();
    R.byH[h] = {
      plantBeatsSkip_cluster: boot(A), plantBeatsSkip_peak: boot(Apeak),
      plantVsSkipCounts: { plant: signs.filter((x) => x > 0).length, tie: signs.filter((x) => x === 0).length, skip: signs.filter((x) => x < 0).length },
      placementMatters: boot(B), placementLogGap: boot(Bmag), bestCellType: bestTag,
      cardMatters: boot(C), skipAtLeastBest: boot(skipBest), bestChoice: bestCard, bestChoiceEffective: ent(bestCard),
      observedF6_plant: Object.keys(cardFlips).length ? mean(Object.values(cardFlips).map((x) => x.flip)) : null, plantFlipsByCard: cardFlips,
      observedF6_cell: Object.keys(cellFlips).length ? mean(Object.values(cellFlips).map((x) => x.flip)) : null, cellFlipsByCard: cellFlips,
      optionsPerContext: mean(nOpts), allA, noiseCounts: noise,
    };
  }
  // Horizon reversal: best option of the context at 6 vs at 20 (cards x cells and skip, options valid at both).
  let same = 0, diff = 0, undetermined = 0, signRev = 0, signN = 0;
  for (const s of seeds) for (const ctx of s.contexts) {
    const ok = ctx.options.filter((o) => vec(o, 6) && vec(o, 20));
    if (ok.length < 2) continue;
    const b6 = ok.reduce((x, y) => (score(vec(y, 6)) > score(vec(x, 6)) ? y : x)), b20 = ok.reduce((x, y) => (score(vec(y, 20)) > score(vec(x, 20)) ? y : x));
    const k = b6 === b20 ? 0 : cmpV(vec(b20, 20), vec(b6, 20));
    if (k === 0) same++; else if (k === 1) diff++; else undetermined++;
    const skip = ok.find((o) => !o.card);
    if (skip) for (const o of ok) if (o.card && o.cell.startsWith('cluster')) { const x = cmpV(vec(o, 6), vec(skip, 6)), y = cmpV(vec(o, 20), vec(skip, 20)); if (x && y) { signN++; if (x !== y) signRev++; } }
  }
  R.horizon = { bestAt6StillBestAt20: same, bestChangesBy20: diff, undetermined, plantVsSkipSignReversals: signRev, of: signN };
}
function bump(o, k) { o[k] = (o[k] ?? 0) + 1; }
writeFileSync(`results/decisions/summary-${tag}.json`, JSON.stringify(out, null, 1));
const f = (b) => (b ? `${(b.mean * 100).toFixed(0)}% [${(b.ci95[0] * 100).toFixed(0)},${(b.ci95[1] * 100).toFixed(0)}] n${b.n}` : '-');
for (const [r, R] of Object.entries(out)) {
  console.log(`\n== ${r}  seeds ${R.seeds} contexts ${R.contexts} short ${JSON.stringify(R.shortSeeds)} excluded ${JSON.stringify(R.excludedOptions)}  horizon ${JSON.stringify(R.horizon)}`);
  for (const h of H) { const x = R.byH[h]; console.log(` h${h}: plant>skip ${f(x.plantBeatsSkip_cluster)} (peak ${f(x.plantBeatsSkip_peak)}) counts ${JSON.stringify(x.plantVsSkipCounts)} | cell matters ${f(x.placementMatters)} gap ${x.placementLogGap.mean.toFixed(2)} best ${JSON.stringify(x.bestCellType)} | card matters ${f(x.cardMatters)} | skip>=best ${f(x.skipAtLeastBest)} | bestChoice eff ${x.bestChoiceEffective.toFixed(2)} | obsF6 plant ${x.observedF6_plant?.toFixed(2)} cell ${x.observedF6_cell?.toFixed(2)} | noise ${JSON.stringify(x.noiseCounts)}`); }
}
