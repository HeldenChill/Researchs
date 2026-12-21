// Reads saved evidence only. Writes evidence/availability.json and evidence/paired.json. Pure reads; paced anyway.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makePacer } from '../pass-1/pacer.mjs';
import * as L from './lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const EV = path.join(here, 'evidence');
const pacer = makePacer();
const rd = (dir, key) => JSON.parse(fs.readFileSync(path.join(EV, dir, key.replaceAll(':', '_') + '.json'), 'utf8'));
const ledger = JSON.parse(fs.readFileSync(path.join(EV, 'ledger.json'), 'utf8'));

// ---------- availability ----------
const avail = {};
for (const policy of ['ordinary', 'deliberate']) {
  const rows = [];
  const stageHist = Array(8).fill(0), routeNom = { A: 0, B: 0 };
  let checkpoints = 0, nominated = 0, ambiguous = 0;
  for (const seed of L.SEEDS) {
    const h = rd('histories', `H:${policy}:${seed}`);
    const noms = h.seasons.filter((r) => r.nominated);
    for (const r of h.seasons) { checkpoints++; stageHist[r.maxStage]++; ambiguous += r.ambiguous ? 1 : 0; if (r.nominated) { nominated++; routeNom[r.nominated.route]++; } }
    const best = h.seasons.reduce((m, r) => Math.max(m, r.maxStage), 0);
    const deaths = h.seasons.flatMap((r) => r.deaths.map((d) => ({ season: r.season, ...d })));
    rows.push({ seed, decisionSeason: h.decision?.season ?? null, route: h.decision?.op.route ?? null, victim: h.decision?.op.victim.name ?? null,
      opportunities: noms.length, laterOpportunities: Math.max(0, noms.length - 1), bestStage: best, breaksAt: best < 7 ? L.STAGES[best + 1] : null,
      figCardSeasons: h.seasons.filter((r) => r.figCard).length, figBoardSeasons: h.seasons.filter((r) => r.figsOnBoard).length,
      ambiguousSeasons: h.seasons.filter((r) => r.ambiguous).length,
      builder: h.builder && { placed: h.builder.placed.length, slots: h.builder.placed.map((p) => `${p.season}:${p.slot}`).join(' '), missed: h.builder.missed, switched: h.builder.switched },
      templateDeathsBeforeDecision: policy === 'deliberate' ? deaths.filter((d) => (h.decision ? d.season < h.decision.season : true)).length : null });
    await pacer.tick();
  }
  avail[policy] = { checkpoints, nominatedCheckpoints: nominated, routeNominated: routeNom, ambiguousCheckpoints: ambiguous,
    maxStageAtCheckpoints: Object.fromEntries(L.STAGES.map((s, i) => [s, stageHist[i]])),
    historiesWithDecision: rows.filter((r) => r.decisionSeason !== null).length, rows };
}

// ---------- paired outcomes ----------
const at = (c, label) => c.samples.find((s) => s.at === label)?.dv ?? null;
const H = ['post-action', 'end 1', 'end 3', 'end 6', 'end 12'];
const COMP = { site: ['replant', 'elsewhere'], cost: ['replant', 'save'], strategy: ['replant', 'keep'], timing: ['replant', 'wait'] };
const arms = [];
for (const k of ledger.order.filter((k) => k.startsWith('C:'))) {
  const sl = ledger.slots[k];
  if (sl.status !== 'done') { arms.push({ k, status: sl.status, error: sl.error }); continue; }
  arms.push({ k, status: 'done', c: rd('continuations', k) });
  await pacer.tick();
}
const byDecision = new Map();
for (const a of arms) {
  const [, , policy, seed, draw, plan] = a.k.split(':');
  const id = `${policy}:${seed}`;
  if (!byDecision.has(id)) byDecision.set(id, { policy, seed: +seed, native: {}, matched: {} });
  byDecision.get(id)[draw][plan] = a;
}
const paired = { horizons: H, comparisons: COMP, groups: {}, seedRows: [] };
for (const [id, d] of byDecision) {
  const h = rd('histories', `H:${d.policy}:${d.seed}`);
  for (const draw of L.DRAWS) {
    const set = d[draw];
    const ok = (p) => set[p]?.status === 'done' && !set[p].c.unresolved;
    // ties: identical action lists and final states
    const ties = [];
    for (let i = 0; i < L.PLANS.length; i++) for (let j = i + 1; j < L.PLANS.length; j++) {
      const a = set[L.PLANS[i]]?.c, b = set[L.PLANS[j]]?.c;
      if (a && b && a.finalHash === b.finalHash && JSON.stringify(a.actions) === JSON.stringify(b.actions)) ties.push(`${L.PLANS[i]}=${L.PLANS[j]}`);
    }
    // first native hand divergence (season index after the decision, 2..12) across all arms
    let divergeAt = null;
    const hs = L.PLANS.map((p) => set[p]?.c?.hands ?? []);
    for (let e = 0; e < 11 && divergeAt === null; e++) if (new Set(hs.map((x) => x[e])).size > 1) divergeAt = e + 2;
    const rp = set.replant?.c;
    const row = { id, policy: d.policy, seed: d.seed, draw, decisionSeason: h.decision.season, route: h.decision.op.route, victim: h.decision.op.victim,
      fig: h.decision.op.figId ?? null, cards: h.decision.op.cards, ties, firstHandDivergenceEnd: divergeAt,
      trigger: rp?.rec.trigger, replantFallback: rp?.rec.fallback ?? null, replantActions: rp?.rec.actions.map((x) => `${x.label}:${x.card ?? ''}:${x.ok ? 'ok' : x.reason}:c${x.cost}:+${x.gained}`),
      dv: Object.fromEntries(L.PLANS.map((p) => [p, ok(p) ? Object.fromEntries(H.map((x) => [x, at(set[p].c, x)])) : null])),
      fates: Object.fromEntries(L.PLANS.map((p) => [p, set[p]?.c && { victim: set[p].c.victimFate, successor: set[p].c.successorFate, wait: set[p].c.wait, seedsSpent: set[p].c.seedsSpent, births: set[p].c.births, blight: set[p].c.blightSnags }])),
      rootBy: Object.fromEntries(L.PLANS.map((p) => [p, set[p]?.c?.rootBy ?? null])) };
    row.diff = Object.fromEntries(Object.entries(COMP).map(([name, [a, b]]) => [name, row.dv[a] && row.dv[b] ? Object.fromEntries(H.map((x) => [x, row.dv[a][x] - row.dv[b][x]])) : null]));
    paired.seedRows.push(row);
  }
}
for (const policy of ['ordinary', 'deliberate']) for (const draw of L.DRAWS) {
  const rows = paired.seedRows.filter((r) => r.policy === policy && r.draw === draw);
  const g = { decisions: rows.length, comparisons: {} };
  for (const name of Object.keys(COMP)) g.comparisons[name] = Object.fromEntries(H.map((x) => [x, L.pairedSummary(rows.map((r) => r.diff[name]?.[x] ?? NaN))]));
  g.signReversals6to12 = Object.fromEntries(Object.keys(COMP).map((name) => [name, rows.filter((r) => r.diff[name] && Math.sign(r.diff[name]['end 6']) !== Math.sign(r.diff[name]['end 12'])).map((r) => r.seed)]));
  g.triggerOpened = rows.filter((r) => r.trigger?.cleared).length;
  g.triggerKilled = rows.filter((r) => r.trigger?.victimDead).length;
  g.tieRows = rows.filter((r) => r.ties.length).map((r) => `${r.seed}:${r.ties.join(',')}`);
  paired.groups[`${policy}/${draw}`] = g;
}
await pacer.finish();
const w = (f, o) => { fs.writeFileSync(path.join(EV, f), JSON.stringify(o, null, 1)); return L.sha(fs.readFileSync(path.join(EV, f))).slice(0, 8); };
console.log('availability', w('availability.json', avail), 'paired', w('paired.json', paired));
fs.writeFileSync(path.join(EV, 'cpu-analyze.json'), JSON.stringify(pacer.report(), null, 1));
