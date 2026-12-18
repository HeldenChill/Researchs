// Section 3: does saturation remove choices? Deterministic replays of policies.mjs games with a per-season trace.
// Replays must match policies-hold.jsonl (vitality, cumulative, peak, plays, fullAt) or the row is flagged.
// ENGINE=guardtrace node audit/saturation.mjs F2r3,A 201-240 -> results/audit/saturation-<rosters>.json
import { readFileSync, writeFileSync } from 'node:fs';
const here = (p) => new URL(p, import.meta.url);
const { CFG } = await import('../roster.mjs');
const { STUDY } = await import('../rosters.mjs');
const root = '../variants/guardtrace/';
const { makeState, canPlace } = await import(root + 'board.js');
const { startSeason, endSeason, availableSeeds } = await import(root + 'economy.js');
const { POLICIES } = await import('../policies.mjs');
const { tidy } = await import('../decisions.mjs');
const legal = (s) => [...s.cells.values()].filter((c) => canPlace(s, c.x, c.y)).length;
const base = new Map(readFileSync(here('../results/decisions/policies-hold.jsonl'), 'utf8').trim().split('\n').map((l) => { const j = JSON.parse(l); return [`${j.roster}|${j.policy}|${j.seed}`, j]; }));
const names = process.argv[2].split(','), [lo, hi] = process.argv[3].split('-').map(Number), pols = (process.argv[4] ?? 'cluster,spread').split(',');
const out = {};
for (const r of names) for (const p of pols) {
  const pool = STUDY[r](), games = [];
  for (let seed = lo; seed <= hi; seed++) {
    const s = makeState(seed, { ...CFG }); s.pool = structuredClone(pool);
    const tr = []; let peak = 0, cum = 0, plays = 0, fullAt = null, end = 'complete';
    for (let i = 0; i < CFG.years * CFG.seasonsPerYear; i++) {
      startSeason(s);
      const cells = [...s.cells.values()], L = legal(s), hand = s.hand.length, store = availableSeeds(s).length;
      const row = { i, trees: s.trees.length, snags: cells.filter((c) => c.snag).length, blight: cells.filter((c) => c.snag?.blight).length, legal: L, hand, store, firstActions: L * (hand + store) };
      const v0 = s.vitality, before = s.nextId;
      POLICIES[p](s);
      row.placed = s.trees.filter((t) => t.id >= before).length; plays += row.placed;
      tidy(s); endSeason(s); tidy(s);
      row.gain = s.vitality - v0; row.vitality = s.vitality;
      if (fullAt === null && !legal(s)) fullAt = i;
      peak = Math.max(peak, row.gain);
      if ((i + 1) % CFG.seasonsPerYear === 0) cum += s.vitality;
      tr.push(row);
      if (s.stats.runaway) { end = 'guard'; break; }
    }
    const b = base.get(`${r}|${p}|${seed}`);
    const match = b && b.vitality === s.vitality && b.cumulative === cum && b.peak === peak && b.plays === plays && b.fullAt === fullAt && b.end === end;
    // Reopen: a season start with legal cells after the first full board.
    const reopen = fullAt === null ? null : tr.filter((x) => x.i > fullAt && x.legal > 0).map((x) => x.i);
    const noPlace = tr.filter((x) => x.placed === 0).length, noChoice = tr.filter((x) => x.firstActions === 0).length;
    const lastGain = [...tr].reverse().find((x) => x.gain > 0)?.i ?? null;
    games.push({ seed, match: !!match, end, fullAt, reopen, noPlaceSeasons: noPlace, noChoiceSeasons: noChoice, lastGainSeason: lastGain, vitality: s.vitality, cumulative: cum, peak, trace: tr.map((x) => [x.i, x.trees, x.snags, x.blight, x.legal, x.hand, x.store, x.firstActions, x.placed, x.gain]) });
  }
  out[`${r}|${p}`] = games;
  const m = games.filter((g) => g.match).length, full = games.filter((g) => g.fullAt !== null);
  const med = (xs) => { const a = [...xs].sort((x, y) => x - y); return a.length ? a[a.length >> 1] : null; };
  console.log(r, p, 'baseline match', m, '/', games.length, '| full', full.length, 'first full median', med(full.map((g) => g.fullAt)), 'range', Math.min(...full.map((g) => g.fullAt)), Math.max(...full.map((g) => g.fullAt)),
    '| reopened', full.filter((g) => g.reopen.length).length, '| no-choice seasons median', med(games.map((g) => g.noChoiceSeasons)), '| no-place median', med(games.map((g) => g.noPlaceSeasons)), '| last gain season median', med(games.map((g) => g.lastGainSeason)));
}
writeFileSync(here(`../results/audit/saturation-${names.join('_')}.json`), JSON.stringify(out));
