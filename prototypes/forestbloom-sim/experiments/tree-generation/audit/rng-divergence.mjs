// Section 2 last bullet: how fast do common-random-number streams desync between options?
// Replays existing contexts (same code path as decisions.mjs rollout) and records, per continuation season,
// the RNG state at season end and the dealt hand. ENGINE=guardtrace node audit/rng-divergence.mjs F2r3,A,E 201-206
process.env.CRN_K ??= '5';
import { writeFileSync } from 'node:fs';
const { CFG } = await import('../roster.mjs');
const { STUDY } = await import('../rosters.mjs');
const root = '../variants/guardtrace/';
const { makeState } = await import(root + 'board.js');
const { startSeason, endSeason, play } = await import(root + 'economy.js');
const { BOTS } = await import(root + 'bots.js');
const { cloneState } = await import(root + 'agent.js');
const { makeRng } = await import('../../../src/rng.js');
const { contextSeasons, clusterCell, spreadCell, tidy } = await import('../decisions.mjs');
function trace(s0, move, contSeed) {
  const s = cloneState(s0);
  if (move && !play(s, move).ok) return null;
  tidy(s); endSeason(s); tidy(s);
  s.rng = makeRng(contSeed);
  const rs = [], hands = [];
  for (let k = 1; k < 20; k++) {
    startSeason(s); hands.push(s.hand.map((g) => g.name).join('|'));
    BOTS.farmer(s); tidy(s); endSeason(s); tidy(s); rs.push(s.rng.state());
    if (s.stats.runaway) break;
  }
  return { rs, hands };
}
const firstDiff = (a, b) => { const n = Math.min(a.length, b.length); for (let i = 0; i < n; i++) if (a[i] !== b[i]) return i + 1; return a.length === b.length ? null : n + 1; };
const names = process.argv[2].split(','), [lo, hi] = process.argv[3].split('-').map(Number);
const out = {};
for (const r of names) {
  const pool = STUDY[r](), res = [];
  for (let seed = lo; seed <= hi; seed++) {
    const { picked } = contextSeasons(seed, pool);
    const s = makeState(seed, { ...CFG }); s.pool = structuredClone(pool);
    for (let i = 0; i <= 59; i++) {
      startSeason(s);
      if (picked.includes(i) && s.hand.length) {
        const c = clusterCell(s), sp = spreadCell(s);
        for (let k = 0; k < 5; k++) {
          const cs = seed * 100000 + i * 100 + k;
          const a = trace(s, null, cs), b = c && trace(s, { from: 'hand', index: 0, x: c.x, y: c.y }, cs), d = sp && sp !== c && trace(s, { from: 'hand', index: 0, x: sp.x, y: sp.y }, cs);
          if (b) res.push({ seed, season: i, k, pair: 'cluster-skip', rng: firstDiff(a.rs, b.rs), hand: firstDiff(a.hands, b.hands) });
          if (b && d) res.push({ seed, season: i, k, pair: 'cluster-spread', rng: firstDiff(b.rs, d.rs), hand: firstDiff(b.hands, d.hands) });
        }
      }
      BOTS.farmer(s); tidy(s); endSeason(s); tidy(s);
      if (s.stats.runaway) break;
    }
  }
  const sum = {};
  for (const p of ['cluster-skip', 'cluster-spread']) {
    const xs = res.filter((x) => x.pair === p);
    const by = (f, h) => xs.filter((x) => x[f] !== null && x[f] <= h).length / (xs.length || 1);
    sum[p] = { n: xs.length, rngDesyncBy: { 1: by('rng', 1), 3: by('rng', 3), 6: by('rng', 6), 12: by('rng', 12), 19: by('rng', 19) }, handDiffersBy: { 1: by('hand', 1), 3: by('hand', 3), 6: by('hand', 6), 12: by('hand', 12), 19: by('hand', 19) }, neverDesync: xs.filter((x) => x.rng === null).length };
  }
  out[r] = { summary: sum, rows: res };
  console.log(r, JSON.stringify(sum));
}
writeFileSync(new URL(`../results/audit/rng-divergence-${names.join('_')}.json`, import.meta.url), JSON.stringify(out, null, 1));
