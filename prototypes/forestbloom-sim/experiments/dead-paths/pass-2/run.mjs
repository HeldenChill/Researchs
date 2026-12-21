// Dead paths Pass 2 runner. One below-normal-priority process, paced by the Pass 1 limiter. Resumable by slot key; never retries.
// Usage: node run.mjs   (needs evidence/manifest.json locked with the same code hashes)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makePacer, PacerStop } from '../pass-1/pacer.mjs';
import { BOTS } from '../../../src/bots.js';
import { availableSeeds } from '../../../src/economy.js';
import * as L from './lib.mjs';
import { codeHashes } from './manifest.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const EV = path.join(here, 'evidence');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { console.error('priority not set:', e.message); process.exit(2); }

const man = JSON.parse(fs.readFileSync(path.join(EV, 'manifest.json'), 'utf8'));
const now = codeHashes();
for (const [f, h] of Object.entries(man.code)) if (now[f] !== h) { console.error(`code changed since manifest: ${f}`); process.exit(2); }

const write = (file, obj) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file + '.tmp', JSON.stringify(obj)); fs.renameSync(file + '.tmp', file); return L.sha(fs.readFileSync(file)); };
const LEDGER = path.join(EV, 'ledger.json');
const ledger = fs.existsSync(LEDGER) ? JSON.parse(fs.readFileSync(LEDGER, 'utf8')) : { slots: {}, order: [] };
const saveLedger = () => write(LEDGER, ledger);
function register(key) { if (!ledger.slots[key]) { ledger.slots[key] = { status: 'registered' }; ledger.order.push(key); } }
function begin(key, input) {
  const sl = ledger.slots[key];
  if (sl.status === 'done' || sl.status === 'failed') return false;
  if (sl.status === 'started') { sl.status = 'failed'; sl.error = 'interrupted before completion; not retried'; saveLedger(); return false; }
  Object.assign(sl, { status: 'started', startedAt: new Date().toISOString(), inputHash: L.sha(input) });
  saveLedger(); // persisted before engine entry
  return true;
}
const finish = (key, outputHash) => { Object.assign(ledger.slots[key], { status: 'done', outputHash }); saveLedger(); };
const failSlot = (key, err) => { Object.assign(ledger.slots[key], { status: 'failed', error: String(err?.message ?? err) }); saveLedger(); };

const pacer = makePacer();
const tick = () => pacer.tick();
const fileOf = (dir, key) => path.join(EV, dir, key.replaceAll(':', '_') + '.json');

// ---------- histories ----------
async function runHistory(policy, seed) {
  const s = L.newGame(seed), builder = policy === 'deliberate' ? L.makeBuilder() : null;
  const seasons = [], genomes = new Map();
  let decision = null;
  for (let k = 0; k < L.HISTORY_SEASONS; k++) {
    L.doStart(s); await tick();
    const sc = L.scan(s); await tick();
    const row = { season: s.season, maxStage: sc.maxStage, stageA: sc.stageA, stageB: sc.stageB, breaksAt: sc.breaksAt, ambiguous: sc.ambiguous, figsOnBoard: sc.figsOnBoard,
      figCard: sc.figCard, nominated: sc.nominated && { route: sc.nominated.route, victim: sc.nominated.victim, figId: sc.nominated.figId ?? null },
      best: sc.candidates.reduce((b, c) => (!b || c.stage > b.stage ? c : b), null), seeds: availableSeeds(s).length, trees: s.trees.length, vitality: s.vitality };
    if (sc.nominated && !decision) decision = { season: s.season, prefix: s.actions.length, stateHash: L.stateHash(s), vitality: s.vitality, op: sc.nominated };
    const prev = L.snapshot(s), cf = s.chainLog.length;
    if (builder) builder.step(s);
    else {
      const ref = L.clone(s); BOTS.farmer(ref); L.farmerLoop(s);
      if (L.stateHash(ref) !== L.stateHash(s)) throw new Error(`farmer mismatch season ${s.season}`);
    }
    await tick();
    L.doEnd(s); await tick();
    row.deaths = L.deathsBetween(prev, s, cf, genomes);
    if (!L.soilZero(s)) throw new Error('soil changed');
    seasons.push(row);
  }
  return { policy, seed, seasons, decision, actions: s.actions, finalHash: L.stateHash(s), waveCapHits: s.stats.waveCapHits,
    builder: builder && { placed: builder.placed, missed: builder.missed, switched: builder.switched, log: builder.log } };
}

// ---------- continuations ----------
async function runArm(base, hkey, op, draw, plan, prefix) {
  const s = L.clone(base);
  const v0 = s.vitality, root0 = { ...(s.stats.rootBy ?? {}) }, st0 = { ...s.stats, types: null, bornKinds: null };
  const rec = L.runPlan(s, op, plan);
  await tick();
  const succ = rec.actions.find((a) => a.label === 'successor' && a.ok);
  const successorId = succ ? s.cells.get(`${rec.successorAt.x},${rec.successorAt.y}`).tree?.id ?? null : null;
  const samples = [{ at: 'post-action', dv: s.vitality - v0, hash: L.stateHash(s) }];
  const seasons = [], hands = [], genomes = new Map(), w = { done: null };
  let victimFate = null, successorFate = null;
  if (!s.trees.some((t) => t.id === op.victim.id)) victimFate = { end: 0, cause: 'decision action (trigger)' };
  for (let e = 1; e <= L.HORIZON_ENDS; e++) {
    if (e > 1) {
      L.doStart(s, draw === 'matched' ? L.fnv(`${hkey}|${s.season}`) : null);
      hands.push(L.handHash(s));
    }
    const prev = L.snapshot(s), cf = s.chainLog.length;
    if (e > 1) { if (plan === 'wait') L.waitSeason(s, op, w); else L.farmerLoop(s); }
    await tick();
    L.doEnd(s); await tick();
    const deaths = L.deathsBetween(prev, s, cf, genomes);
    for (const d of deaths) {
      if (d.id === op.victim.id && !victimFate) victimFate = { end: e, cause: d.cause, ageBefore: d.ageBefore };
      if (d.id === successorId && !successorFate) successorFate = { end: e, cause: d.cause, ageBefore: d.ageBefore };
    }
    if (!L.soilZero(s)) throw new Error('soil changed');
    seasons.push({ end: e, dv: s.vitality - v0, trees: s.trees.length, store: s.store.length, deaths });
    if (L.SAMPLE_ENDS.includes(e)) samples.push({ at: `end ${e}`, dv: s.vitality - v0, hash: L.stateHash(s) });
  }
  const rootBy = {};
  for (const [k, v] of Object.entries(s.stats.rootBy ?? {})) { const d = v - (root0[k] ?? 0); if (d) rootBy[k] = d; }
  const d = (k) => s.stats[k] - st0[k];
  return { hkey, plan, draw, rec, samples, seasons, hands, victimFate, successorId, successorFate, wait: w.done, rootBy,
    gainPlayer: d('gainPlayer'), gainAuto: d('gainAuto'), seedsSpent: d('converted'), births: d('births'), blightSnags: d('blightSnags'), extraPlacements: d('extraPlacements'),
    unresolved: d('waveCapHits') > 0, actions: s.actions.slice(prefix), finalHash: L.stateHash(s) };
}

let stop = null;
try {
  const H = [];
  for (const policy of ['ordinary', 'deliberate']) for (const seed of L.SEEDS) { const k = `H:${policy}:${seed}`; register(k); H.push([k, policy, seed]); }
  saveLedger();
  for (const [k, policy, seed] of H) {
    if (!begin(k, { policy, seed, manifest: man.code })) continue;
    try { finish(k, write(fileOf('histories', k), await runHistory(policy, seed))); }
    catch (e) { failSlot(k, e); if (e instanceof PacerStop) throw e; }
  }
  // Decisions and continuations: registered for every history that nominated a checkpoint, before any of them runs.
  const hist = H.filter(([k]) => ledger.slots[k].status === 'done').map(([k, policy, seed]) => ({ k, policy, seed, h: JSON.parse(fs.readFileSync(fileOf('histories', k), 'utf8')) }))
    .filter((x) => x.h.decision);
  for (const x of hist) { register(`D:${x.k}`); for (const draw of L.DRAWS) for (const plan of L.PLANS) register(`C:${x.k}:${draw}:${plan}`); }
  saveLedger();
  for (const x of hist) {
    const dk = `D:${x.k}`, { decision } = x.h;
    let base = null;
    if (ledger.slots[dk].status === 'done' || begin(dk, decision)) {
      base = L.replay(x.seed, x.h.actions.slice(0, decision.prefix));
      if (L.stateHash(base) !== decision.stateHash) { failSlot(dk, 'replayed prefix does not match the decision state'); continue; }
      if (ledger.slots[dk].status !== 'done') finish(dk, write(fileOf('decisions', dk), { ...decision, legalPrefixReplayed: true }));
    } else continue;
    await tick();
    for (const draw of L.DRAWS) for (const plan of L.PLANS) {
      const ck = `C:${x.k}:${draw}:${plan}`;
      if (!begin(ck, { decision: decision.stateHash, draw, plan })) continue;
      try {
        if (L.stateHash(base) !== decision.stateHash) throw new Error('branch entry state differs');
        finish(ck, write(fileOf('continuations', ck), await runArm(base, x.k, decision.op, draw, plan, decision.prefix)));
      } catch (e) { failSlot(ck, e); if (e instanceof PacerStop) throw e; }
    }
  }
  await pacer.finish();
} catch (e) { stop = e instanceof PacerStop ? `pacer stop: ${e.message}` : `error: ${e.stack}`; }
const cpu = { ...pacer.report(), stop: stop ?? 'budget complete' };
write(path.join(EV, 'cpu-run.json'), cpu);
const counts = {};
for (const sl of Object.values(ledger.slots)) counts[sl.status] = (counts[sl.status] ?? 0) + 1;
console.log(JSON.stringify({ counts, cpu }, null, 1));
process.exit(stop ? 3 : 0);
