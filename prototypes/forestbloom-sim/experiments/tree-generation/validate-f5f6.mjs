// F5/F6 on fresh holdout seeds (handoff section 2: validate before any further optimization). Same metric code.
// ENGINE=guard node --max-old-space-size=8192 validate-f5f6.mjs  -> results/decisions/f5f6-holdout.json
import { writeFileSync, readFileSync } from 'node:fs';
const { strategies, inversion } = await import('./metrics.mjs');
const { STUDY } = await import('./rosters.mjs');
const P4 = JSON.parse(readFileSync('results/phase4.json', 'utf8')).rows;
const ID = { A: 'ref A', B: 'ref B', D: 'ref D', E: 'ref E', F2r2: 'F2 run 2', F2r3: 'F2 run 3', F4r2: 'F4 run 2' };
const F5S = Array.from({ length: 10 }, (_, i) => 301 + i), F6S = [301, 302, 303, 304, 305, 306];
const out = { engine: process.env.ENGINE, f5Seeds: '301-310', f6Seeds: '301-306', note: 'F6 here is the old injected-card probe; zero = no measured sign reversal', rows: [] };
for (const [k, id] of Object.entries(ID)) {
  const pool = STUDY[k](), old = P4.find((r) => r.id === id);
  const t0 = Date.now(); const f5 = strategies(pool, { seeds: F5S }); const f6 = inversion(pool, F6S);
  const row = { roster: k, size: pool.length, F5old: old.F5, F5hold: f5.F5, viable: f5.specialists.filter((x) => x.viable).map((x) => x.tree), F6old: old.F6, F6hold: f6.F6, f6Contexts: f6.contexts };
  out.rows.push(row); writeFileSync('results/decisions/f5f6-holdout.json', JSON.stringify(out, null, 1));
  console.error(k, JSON.stringify(row), `${Math.round((Date.now() - t0) / 1000)} s`);
}
