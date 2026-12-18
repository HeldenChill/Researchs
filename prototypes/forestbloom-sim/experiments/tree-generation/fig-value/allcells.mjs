// Was the cell heuristic the problem? Every legal cell touching a broadleaf (plus the avoid cell) for evenly spaced historical
// contexts. Best cell chosen on runs 0-9, scored on runs 10-29. Hidden draws vary. ENGINE=guardtrace node fig-value/allcells.mjs <part> <parts>
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { walk, legal, adj, traced, FOLLOW, FIRST, FIG, play, observeCell, observe, L } from './fv-lib.mjs';
const part = +process.argv[2], parts = +process.argv[3], f = new URL(`../results/fig-value/allcells-${part}.jsonl`, import.meta.url);
const done = new Set(existsSync(f) ? readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => { const j = JSON.parse(l); return `${j.roster}${j.seed}`; }) : []);
const m = (a) => a.reduce((x, y) => x + y, 0) / a.length, jobs = []; for (const r of ['A', 'B', 'D']) for (const [a, b] of [[1, 30], [451, 480]]) for (let s = a; s <= b; s++) jobs.push([r, s]);
jobs.forEach(([r, seed], j) => { if (j % parts !== part || done.has(`${r}${seed}`)) return;
  let nth = 0; const rows = [];
  walk(r, seed, (s, season, gains, recent) => { if (nth++ % 5 !== seed % 5) return; // about 2 contexts per game
    for (const [fn, fo] of Object.entries(FOLLOW)) {
      const run = (first, k) => { const t = traced(s, first, fo, (3000000000 + seed * 10000 + season * 100 + k) >>> 0, { hidden: true, maxh: 13 }); return t?.at[12] === undefined ? null : L(t.at[12]); };
      const skip = Array.from({ length: 30 }, (_, k) => run(FIRST.skip, k));
      const at = (c) => (st) => play(st, { from: 'hand', index: st.hand.findIndex((g) => g.name === FIG), x: c.x, y: c.y }).ok;
      const d = (c, a, b) => { const z = []; for (let k = a; k < b; k++) { const x = run(at(c), k); if (x !== null && skip[k] !== null) z.push(x - skip[k]); } return z; };
      const cs = legal(s).filter((c) => adj(s, c).some((n) => n.tree?.genome.tags.includes('broadleaf'))); if (!cs.length) continue;
      const sc = cs.map((c) => ({ c, v: m(d(c, 0, 10)) })).sort((a, b) => b.v - a.v), top = sc[0], z = d(top.c, 10, 30);
      rows.push({ season, follower: fn, cells: cs.length, screen: top.v, fresh: m(z), se: Math.sqrt(m(z.map((x) => (x - m(z)) ** 2)) / (z.length - 1)), positiveCells: sc.filter((x) => x.v > 0).length, medianCell: sc[sc.length >> 1].v, cell: observeCell(s, top.c, gains), obs: observe(s, gains, recent) });
    } });
  appendFileSync(f, JSON.stringify({ roster: r, seed, rows }) + '\n'); });
console.error('all done');
