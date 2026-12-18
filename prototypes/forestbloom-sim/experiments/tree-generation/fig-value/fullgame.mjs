// Whole 80-season games: the same Fig policy at every Fig hand. ENGINE=guardtrace node fig-value/fullgame.mjs <roster> <lo-hi> <out>
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { makeState, CFG, ROSTERS, startSeason, endSeason, tidy, FOLLOW, POLICY, FIG, FIRST, legal, ruleFires } from './fv-lib.mjs';
const [, , r, range, out] = process.argv, [lo, hi] = range.split('-').map(Number), f = new URL(`../results/fig-value/${out}.jsonl`, import.meta.url);
const done = new Set(existsSync(f) ? readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).seed) : []);
for (let seed = lo; seed <= hi; seed++) { if (done.has(seed)) continue; const res = {};
  for (const [fn, fo] of Object.entries(FOLLOW)) for (const [pn, pol] of Object.entries(POLICY)) {
    const s = makeState(seed, { ...CFG }); s.pool = ROSTERS[r](); const g = { offers: 0, figPlays: 0, fires: 0, noPlace: 0, noLegal: 0, at: [] };
    for (let i = 0; i < 80; i++) { startSeason(s); const p0 = s.stats.placements, l0 = legal(s).length, id = s.nextId;
      if (s.hand.some((x) => x.name === FIG)) { g.offers++; if (pn === 'rule' && ruleFires(s)) g.fires++; pol(s); } fo(s);
      g.figPlays += s.trees.filter((t) => t.id >= id && t.genome.name === FIG).length; if (s.stats.placements === p0) g.noPlace++; if (!l0) g.noLegal++;
      tidy(s); endSeason(s); tidy(s); if (i === 39 || i === 79) g.at.push(s.vitality); if (s.stats.runaway) { g.guard = i; break; } }
    g.vitality = s.vitality; g.placements = s.stats.placements; g.births = s.stats.births; g.legalEnd = legal(s).length; res[`${fn}:${pn}`] = g; }
  appendFileSync(f, JSON.stringify({ roster: r, seed, res }) + '\n'); console.error(r, seed); }
console.error('all done');
