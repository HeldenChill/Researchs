// node fig-value/explore.mjs : historical data only (seeds 1-30 and 451-480). Writes results/fig-value/explore.json
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { bootSeeds, mean } from '../audit/lib.mjs';
const dir = new URL('../results/fig-value/', import.meta.url), L = (v) => Math.sign(v) * Math.log1p(Math.abs(v));
export function load(prefix) {
  const C = []; for (const f of readdirSync(dir).filter((x) => x.startsWith(prefix) && x.endsWith('.jsonl')).sort()) for (const l of readFileSync(new URL(f, dir), 'utf8').split('\n').filter(Boolean)) { const j = JSON.parse(l); for (const c of j.contexts) C.push({ roster: j.roster, seed: j.seed, ...c }); } return C; }
// Mean paired log difference a - b at horizon index hi, over runs where both exist. runs = optional [from, to).
export function diff(c, fo, a, b, hi = 1, from = 0, to = 1e9) { const A = c.res[`${fo}:${a}`], B = c.res[`${fo}:${b}`]; if (!A || !B) return null; const d = []; for (let k = from; k < Math.min(to, A.at[hi].length); k++) { const x = A.at[hi][k], y = B.at[hi][k]; if (x !== null && y !== null) d.push(L(x) - L(y)); } if (!d.length) return null; const m = mean(d), v = d.length > 1 ? d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) : 0; return { m, se: Math.sqrt(v / d.length), n: d.length }; }
export const group = (items) => { const g = new Map(); for (const i of items) { const k = i.seed; if (!g.has(k)) g.set(k, []); g.get(k).push(i); } return [...g.values()]; }; // whole game seed across rosters
export const ci = (items, f = (i) => i.v) => { const s = (g) => { const z = g.flat(); return z.length ? mean(z.map(f)) : null; }, G = group(items); return { n: items.length, ratio: Math.exp(s(G)), CI: bootSeeds(G, s, 1000).map(Math.exp) }; };
const fmt = (x) => `${x.ratio.toFixed(2)} [${x.CI.map((q) => q.toFixed(2)).join(', ')}] n${x.n}`;
const isMain = /fig-value\/explore.mjs$/.test(process.argv[1].replace(/\\/g, '/'));
if (isMain) {
  const C = load(process.argv[2] ?? 'hist-'), out = { contexts: C.length }; console.log('contexts', C.length);
  const PAIRS = [['sacrifice', 'skip'], ['safe', 'skip'], ['avoid', 'skip'], ['actual', 'skip'], ['sacrifice', 'avoid'], ['safe', 'avoid'], ['sacrifice', 'bodySacrifice'], ['safe', 'bodySafe'], ['bodySacrifice', 'skip'], ['bodySafe', 'skip']];
  out.pairs = {};
  for (const fo of ['farmer', 'aware']) for (const r of ['A', 'B', 'D', 'all']) for (const [a, b] of PAIRS) { const items = C.filter((c) => r === 'all' || c.roster === r).map((c) => ({ seed: c.seed, d: diff(c, fo, a, b) })).filter((i) => i.d).map((i) => ({ ...i, v: i.d.m })); const x = out.pairs[`${fo} ${r} ${a}-${b}`] = ci(items); if (r === 'all') console.log(fo, r, `${a} vs ${b}`, fmt(x)); }
  // Oracle: how much could perfect foresight of the context effect be worth? Choose on runs 0-9, score on runs 10-19, and the reverse.
  out.oracle = {};
  for (const fo of ['farmer', 'aware']) for (const opts of [['sacrifice', 'safe'], ['sacrifice', 'safe', 'avoid', 'actual']]) {
    const items = [], picks = {};
    for (const c of C) { let v = 0; for (const [p, q] of [[0, 10], [10, 0]]) { let best = 'skip', bm = 0; for (const b of opts) { const d = diff(c, fo, b, 'skip', 1, p, p + 10); if (d && d.m > bm) { bm = d.m; best = b; } } picks[best] = (picks[best] ?? 0) + 0.5; if (best !== 'skip') v += (diff(c, fo, best, 'skip', 1, q, q + 10)?.m ?? 0) / 2; } items.push({ seed: c.seed, v }); }
    out.oracle[`${fo} ${opts.join('+')}`] = { ...ci(items), picks }; console.log('oracle vs always skip', fo, opts.join('+'), fmt(ci(items)), JSON.stringify(picks));
  }
  // The 30 winners, on continuations never used to select them.
  const W = JSON.parse(readFileSync(new URL('../results/audit/fig-winners.json', import.meta.url), 'utf8')).filter((x) => x.t > 2.09); out.winners = [];
  for (const w of W) { const c = C.find((q) => q.roster === w.roster && q.seed === w.seed && q.season === w.season), g = (b, a = w.branch) => diff(c, w.follower, a, b); const B = w.branch === 'safe' ? 'bodySafe' : 'bodySacrifice'; const x = c.cells[w.branch], o = c.cells.sacrifice, z = c.cells.safe, t = (d) => (d ? `${Math.exp(d.m).toFixed(2)}(${(d.m / (d.se || 1e-9)).toFixed(0)})` : '-'), R = c.res[`${w.follower}:${w.branch}`], Sk = c.res[`${w.follower}:skip`];
    out.winners.push({ id: `${w.roster}${w.seed}/${w.season}`, follower: w.follower, branch: w.branch, skip: g('skip'), avoid: g('avoid'), body: g(B), immediate: R.immediate, firstPlays: R.firstPlays, skipFirstPlays: Sk.firstPlays, sameCell: !!z && o.x === z.x && o.y === z.y, obs: c.obs, cell: x });
    console.log(`${w.roster}${w.seed}/${w.season}`.padEnd(8), w.follower[0], w.branch.padEnd(9), 'skip', t(g('skip')), 'avoid', t(g('avoid')), 'body', t(g(B)), 'imm', R.immediate, 'plays', R.firstPlays, Sk.firstPlays, 'seeds', c.obs.seeds, 'same', !!z && o.x === z.x && o.y === z.y ? 1 : 0, 'broad', x.adjBroad, 'left', x.minLeft + '-' + x.maxLeft, 'risk', Math.round(x.gainAtRisk), 'doomed', x.doomed, 'kills', R.kills, 'kg', R.killGain, 'rec3', Math.round(c.obs.recent3)); }
  writeFileSync(new URL(`explore-${process.argv[2] ?? 'hist-'}.json`, dir), JSON.stringify(out, null, 1));
}
