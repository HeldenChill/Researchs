// node fig-value/cues.mjs [prefix] : exploration of pre-decision cues on historical contexts. Train = seeds 1-30, check = 451-480.
// Policy value of a rule = mean log(branch / skip) over ALL contexts, 0 where the rule does not fire.
import { writeFileSync } from 'node:fs';
import { load, diff, ci } from './explore.mjs';
import { mean } from '../audit/lib.mjs';
const prefix = process.argv[2] ?? 'hidden-', C = load(prefix);
const rank = (xs) => { const o = xs.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]), r = Array(xs.length); for (let i = 0; i < o.length;) { let j = i; while (j < o.length && o[j][0] === o[i][0]) j++; for (let k = i; k < j; k++) r[o[k][1]] = (i + j - 1) / 2; i = j; } return r; };
const corr = (a, b) => { const x = rank(a), y = rank(b), mx = mean(x), my = mean(y); let s = 0, u = 0, v = 0; for (let i = 0; i < x.length; i++) { s += (x[i] - mx) * (y[i] - my); u += (x[i] - mx) ** 2; v += (y[i] - my) ** 2; } return s / Math.sqrt(u * v || 1); };
const OTHER = ['Alder', 'Aspen', 'Birch', 'Elder', 'Hawthorn', 'Linden', 'Oak', 'Rowan', 'Willow', 'Yew'];
export const feats = (c, b) => { const x = c.cells[b]; return { ...Object.fromEntries(Object.entries(c.obs).filter(([, v]) => typeof v === 'number')), ...Object.fromEntries(Object.entries(x).filter(([k, v]) => typeof v === 'number' && !['x', 'y'].includes(k)).map(([k, v]) => [`cell.${k}`, v])), ...Object.fromEntries(OTHER.map((n) => [`hand.${n}`, c.obs.hand.includes(n) ? 1 : 0])) }; };
const out = {};
for (const fo of ['farmer', 'aware']) for (const b of ['sacrifice', 'safe', 'avoid']) {
  const I = C.map((c) => { const d = diff(c, fo, b, 'skip'), a = b === 'avoid' ? null : diff(c, fo, b, 'avoid'); return d && { seed: c.seed, v: d.m, a: a?.m, f: feats(c, b), train: c.seed < 100 }; }).filter(Boolean);
  const T = I.filter((i) => i.train), V = I.filter((i) => !i.train), names = Object.keys(I[0].f), nT = C.filter((c) => c.seed < 100).length, nV = C.length - nT;
  const cor = names.map((n) => [n, corr(T.map((i) => i.f[n] ?? 0), T.map((i) => i.v)), corr(V.map((i) => i.f[n] ?? 0), V.map((i) => i.v))]).sort((p, q) => Math.abs(q[1]) - Math.abs(p[1]));
  // All one-condition tests, then pairs built from them. Support >= 12 contexts and >= 8 seeds in train.
  const tests = []; for (const n of names) { const vals = [...new Set(T.map((i) => i.f[n]))].sort((p, q) => p - q), cuts = vals.length > 12 ? [0.05, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8, 0.9, 0.95].map((q) => vals[Math.floor(q * (vals.length - 1))]) : vals; for (const k of new Set(cuts)) { tests.push({ t: `${n} <= ${k}`, f: (i) => i.f[n] <= k }); tests.push({ t: `${n} >= ${k}`, f: (i) => i.f[n] >= k }); } }
  for (const t of tests) t.m = T.map(t.f);
  const ok = (idx) => idx.length >= 12 && new Set(idx.map((k) => T[k].seed)).size >= 8;
  const R = []; const add = (t, m, f) => { const idx = []; for (let k = 0; k < T.length; k++) if (m(k)) idx.push(k); if (!ok(idx)) return; R.push({ t, f, n: idx.length, gain: mean(idx.map((k) => T[k].v)), value: idx.reduce((a, k) => a + T[k].v, 0) / nT }); };
  for (const t of tests) add(t.t, (k) => t.m[k], t.f);
  for (let p = 0; p < tests.length; p++) for (let q = p + 1; q < tests.length; q++) add(`${tests[p].t} & ${tests[q].t}`, (k) => tests[p].m[k] && tests[q].m[k], (i) => tests[p].f(i) && tests[q].f(i));
  const top = [...R].sort((x, y) => y.value - x.value).slice(0, 300), seen = new Set(), best = []; for (const r of top) { const g = T.map((i) => +r.f(i)).join(''); if (seen.has(g)) continue; seen.add(g); const h = V.filter(r.f); best.push({ rule: r.t, trainN: r.n, trainGain: Math.exp(r.gain), trainValue: r.value, checkN: h.length, checkGain: h.length ? Math.exp(mean(h.map((i) => i.v))) : null, checkValue: h.reduce((a, i) => a + i.v, 0) / nV, checkVsAvoid: h.length && b !== 'avoid' ? Math.exp(mean(h.map((i) => i.a ?? 0))) : null }); if (best.length === 12) break; }
  out[`${fo} ${b}`] = { n: I.length, testsTried: R.length, positiveTrain: R.filter((r) => r.gain > 0).length, correlations: cor, best };
  console.log(`\n== ${fo} ${b} n${I.length} rules tried ${R.length}, positive in train ${R.filter((r) => r.gain > 0).length}`);
  console.log('cues (train/check rho):', cor.slice(0, 12).map(([n, x, y]) => `${n} ${x.toFixed(2)}/${y.toFixed(2)}`).join(', '));
  for (const r of best.slice(0, 6)) console.log(`${r.rule} | train n${r.trainN} x${r.trainGain.toFixed(2)} | check n${r.checkN} x${r.checkGain?.toFixed(2)} vsAvoid ${r.checkVsAvoid?.toFixed(2)}`);
}
writeFileSync(new URL(`../results/fig-value/cues-${prefix}.json`, import.meta.url), JSON.stringify(out, null, 1));
