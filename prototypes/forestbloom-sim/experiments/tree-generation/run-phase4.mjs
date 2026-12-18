// Phase 4: multi-objective roster generation. ENGINE=guard node --max-old-space-size=8192 run-phase4.mjs
// Stage 1 search (selection seeds) -> results/phase4-search.json ; stage 2 final metrics on fresh seeds -> results/phase4.json.
// Deterministic: rerunning resumes from the disk cache.
import { writeFileSync, readFileSync } from 'node:fs';
import { liveTrees, liveByName, GROUPS, ORIGINAL, ENGINE } from './roster.mjs';
import { ROSTERS, D_PICKS, E_PICKS, textOf } from './rosters.mjs';
import { cheap, resilience, strategies, inversion, FLOOR } from './metrics.mjs';
import { makeRng } from '../../src/rng.js';

const log = (...a) => console.error(new Date().toISOString().slice(11, 19), ...a);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// Candidate pool P: priority screen (stratified, 305) + originals + G1-G5 + D and E picks + 30 random snag+pick (S) trees.
const screen = JSON.parse(readFileSync('results/priority.json', 'utf8')).screen.map((r) => r.name);
const byG = Object.fromEntries(Object.values(GROUPS).map((t) => [t.name, t]));
const S = makeRng(4242).shuffle(liveTrees().filter((c) => c.tree.name[0] === 'S')).slice(0, 30).map((c) => c.tree);
const P = [...new Map([...screen.map((n) => byG[n] ?? liveByName(n).tree), ...ORIGINAL(), ...D_PICKS.map((n) => liveByName(n).tree),
  ...E_PICKS.map((n) => liveByName(n).tree), ...S].map((t) => [t.name, t])).values()];

// Stage 1 objective values on selection seeds (cheap where possible).
const SEL = { seeds: range(1, 5) };
const OBJ = {
  F1: { steps: 80, f: (p) => cheap(p, SEL).F1 },
  F2: { steps: 80, f: (p) => cheap(p, SEL).F2 },
  F4: { steps: 80, f: (p) => cheap(p, SEL).F4 },
  F3: { steps: 40, f: (p) => resilience(p, SEL).F3 },
  F5: { steps: 40, f: (p) => strategies(p, { seeds: [1, 2, 3] }).F5 },
  F6: { steps: 40, f: (p) => inversion(p, [1, 2]).F6 },
};
// Lexicographic: under the floor the search climbs F1 first (rank 0), above it the objective (rank 1).
// Fix 2026-12-18: the first version scored 0 under the floor; 8 of 18 runs never left their random start.
const score = (o, p) => { const f1 = cheap(p, SEL).F1; if (o !== 'F1' && f1 < FLOOR) return { rank: 0, v: f1, f1 }; return { rank: 1, v: OBJ[o].f(p), f1 }; };
const better = (a, b) => a.rank > b.rank || (a.rank === b.rank && a.v >= b.v);

const search = { engine: ENGINE, poolSize: P.length, selection: 'seeds 1-5 (F5 1-3, F6 1-2); mutation = swap one slot; accept if not worse', runs: [] };
const RUNS = 3;
for (const [o, { steps }] of Object.entries(OBJ)) for (let r = 1; r <= RUNS; r++) {
  const rng = makeRng(1000 * Number(o.slice(1)) + r);
  let cur = rng.shuffle(P).slice(0, 11), cs = score(o, cur);
  const run = { objective: o, run: r, start: cur.map((t) => t.name), accepted: [], evaluated: 0 };
  for (let k = 0; k < steps; k++) {
    const slot = rng.int(11);
    const pick = rng.pick(P.filter((t) => !cur.some((u) => u.name === t.name)));
    const next = cur.map((t, j) => (j === slot ? pick : t));
    const ns = score(o, next); run.evaluated++;
    if (better(ns, cs)) { if (ns.rank > cs.rank || ns.v > cs.v) run.accepted.push({ step: k, out: cur[slot].name, in: pick.name, v: ns.v, f1: ns.f1 }); cur = next; cs = ns; }
  }
  run.final = cur.map((t) => t.name); run.value = cs.rank ? cs.v : 0; run.reachedFloor = cs.rank === 1; run.f1 = cs.f1;
  search.runs.push(run);
  writeFileSync('results/phase4-search.json', JSON.stringify(search, null, 1));
  log('search', o, 'run', r, cs.rank ? 'value' : 'UNDER FLOOR f1', cs.v.toFixed(3), 'F1', cs.f1.toFixed(3), 'accepted', run.accepted.length);
}

// Stage 2: every roster on fresh seeds, all six metrics.
const MAIN = { seeds: range(1, 30) }, HOLD = { seeds: range(31, 50) }, F3S = { seeds: range(31, 40) };
const tree = (n) => P.find((t) => t.name === n);
const rosters = [
  ...Object.entries(ROSTERS).map(([k, f]) => ({ id: `ref ${k}`, pool: f() })),
  ...search.runs.map((r) => ({ id: `${r.objective} run ${r.run}`, pool: r.final.map(tree), selValue: r.value })),
];
const out = { engine: ENGINE, seeds: { F1F2F4: '1-30 and holdout 31-50', F3: '31-40', F5: '31-35', F6: '4-6' }, rows: [] };
for (const R of rosters) {
  const m = cheap(R.pool, MAIN), h = cheap(R.pool, HOLD);
  const f3 = resilience(R.pool, F3S), f5 = strategies(R.pool, { seeds: range(31, 35) }), f6 = inversion(R.pool, [4, 5, 6]);
  const row = { id: R.id, size: R.pool.length, selValue: R.selValue ?? null,
    F1: m.F1, F1hold: h.F1, F2: m.F2, F2hold: h.F2, F4: m.F4, F4hold: h.F4, F3: f3.F3, F5: f5.F5, F6: f6.F6,
    runaways: m.ev.runaways + h.ev.runaways, guards: m.ev.guards + h.ev.guards, top: m.ev.top, topShare: m.ev.topShare, peak: m.ev.peak,
    trees: R.pool.map((t) => ({ name: t.name, text: textOf(t), tags: t.tags, rule: t.rules[0] })), loo: f3.loo, specialists: f5.specialists,
    flips: f6.pairs.filter((p) => p.flip > 0).map((p) => `${p.pair} +${p.pPlus.toFixed(2)} -${p.pMinus.toFixed(2)}`) };
  out.rows.push(row);
  writeFileSync('results/phase4.json', JSON.stringify(out, null, 1));
  log('final', R.id.padEnd(12), ['F1', 'F2', 'F3', 'F4', 'F5', 'F6'].map((k) => `${k} ${row[k].toFixed(2)}`).join(' '), 'hold F1', row.F1hold.toFixed(2), 'runaways', row.runaways);
}
// Pareto front (higher is better on all six; F2-F6 rows under the floor are excluded).
const K = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6'];
const ok = out.rows.filter((r) => r.F1 >= FLOOR);
for (const r of out.rows) r.pareto = ok.includes(r) && !ok.some((q) => q !== r && K.every((k) => q[k] >= r[k]) && K.some((k) => q[k] > r[k]));
writeFileSync('results/phase4.json', JSON.stringify(out, null, 1));
log('done; pareto:', out.rows.filter((r) => r.pareto).map((r) => r.id).join(', '));
