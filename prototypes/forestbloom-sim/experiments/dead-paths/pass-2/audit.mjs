// Independent audit from saved evidence, plus the 4 exact replays (budget). Writes evidence/audit.json and evidence/traces/*.json.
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
const fails = [];
const check = (ok, msg) => { if (!ok) fails.push(msg); };

// Ledger: no duplicate slots, every slot done, output hashes match files, budget respected.
const keys = ledger.order;
check(new Set(keys).size === keys.length, 'duplicate slot keys');
const dirOf = (k) => (k.startsWith('H:') ? 'histories' : k.startsWith('D:') ? 'decisions' : 'continuations');
for (const k of keys) {
  const sl = ledger.slots[k];
  check(sl.status === 'done', `${k} ${sl.status}`);
  const f = path.join(EV, dirOf(k), k.replaceAll(':', '_') + '.json');
  check(fs.existsSync(f) && L.sha(fs.readFileSync(f)) === sl.outputHash, `${k} trace missing or hash differs`);
}
const n = (p) => keys.filter((k) => k.startsWith(p)).length;
check(n('H:') <= 48 && n('D:') <= 48 && n('C:') <= 480, 'budget exceeded');

// Costs and payments in every recorded action list: accepted plays cost 0, 1, 2 ... within a season; a paid seed is never paid or planted again.
function auditActions(label, actions, startPlacements = 0) {
  let season = null, k = startPlacements;
  const spent = new Set();
  for (const a of actions) {
    if (a.op === 'start') { season = a.season; k = 0; continue; }
    if (a.op !== 'play' || !a.ok) continue;
    if (a.season !== season) { season = a.season; k = startPlacements; }
    check(a.cost === k, `${label} season ${a.season} cost ${a.cost} expected ${k}`);
    k++;
    if (a.args.from === 'store') check(!spent.has(a.args.id), `${label} planted a paid seed ${a.args.id}`);
    for (const id of a.args.pay) { check(!spent.has(id), `${label} seed ${id} paid twice`); spent.add(id); }
    if (a.args.from === 'store') spent.add(a.args.id);
  }
}
const H = keys.filter((k) => k.startsWith('H:'));
for (const k of H) { const h = rd('histories', k); auditActions(k, h.actions); await pacer.tick(); }

// Continuations: branch entry, hand matching, scoring totals.
const C = keys.filter((k) => k.startsWith('C:'));
const groups = new Map();
for (const k of C) {
  const c = rd('continuations', k);
  const [, , policy, seed, draw, plan] = k.split(':');
  const hk = `H:${policy}:${seed}`, d = rd('decisions', `D:${hk}`), h = rd('histories', hk);
  check(ledger.slots[k].inputHash === L.sha({ decision: d.stateHash, draw, plan }), `${k} entry state not the decision state`);
  // The decision season continues the prefix: placements already made that season before the checkpoint = 0.
  auditActions(k, [{ op: 'start', season: d.season }, ...c.actions]);
  const credit = Object.values(c.rootBy).reduce((x, y) => x + y, 0);
  check(Math.abs(credit - c.samples.at(-1).dv) < 1e-6, `${k} root credit ${credit} != Vitality change ${c.samples.at(-1).dv}`);
  check(Math.abs(c.gainPlayer + c.gainAuto - c.samples.at(-1).dv) < 1e-6, `${k} player + auto != Vitality change`);
  check(c.samples.length === 1 + L.SAMPLE_ENDS.length && c.seasons.length === L.HORIZON_ENDS, `${k} missing samples`);
  check(!c.unresolved, `${k} wave cap hit`);
  const gk = `${hk}:${draw}`;
  if (!groups.has(gk)) groups.set(gk, []);
  groups.get(gk).push(c.hands);
  check(h.decision.stateHash === d.stateHash, `${k} decision record differs from history`);
  await pacer.tick();
}
const handReport = { matchedEqual: 0, matchedGroups: 0, nativeEqual: 0, nativeGroups: 0 };
for (const [gk, hs] of groups) {
  const same = hs.every((x) => JSON.stringify(x) === JSON.stringify(hs[0]));
  if (gk.endsWith(':matched')) { handReport.matchedGroups++; if (same) handReport.matchedEqual++; else fails.push(`${gk} matched hands differ`); }
  else { handReport.nativeGroups++; if (same) handReport.nativeEqual++; }
}

// 4 exact replays of completed arms from seed: history prefix + arm actions.
// chosen from paired.json as the handoff asks: largest positive and negative site comparison at 6 ends per policy (deliberate, ordinary).
const paired = JSON.parse(fs.readFileSync(path.join(EV, 'paired.json'), 'utf8'));
const pick = (policy, sign) => paired.seedRows.filter((r) => r.policy === policy && r.draw === 'native' && r.diff.site && Math.sign(r.diff.site['end 6']) === sign)
  .sort((a, b) => sign * (b.diff.site['end 6'] - a.diff.site['end 6']))[0];
const chosen = [['deliberate', 1, 'replant'], ['deliberate', -1, 'replant'], ['deliberate', -1, 'elsewhere'], ['ordinary', 1, 'replant']]
  .map(([p, s, plan]) => ({ row: pick(p, s), plan })).filter((x) => x.row);
const replays = [];
fs.mkdirSync(path.join(EV, 'traces'), { recursive: true });
for (const { row, plan } of chosen) {
  const hk = `H:${row.policy}:${row.seed}`, ck = `C:${hk}:native:${plan}`;
  const h = rd('histories', hk), c = rd('continuations', ck);
  const s = L.replay(row.seed, [...h.actions.slice(0, h.decision.prefix), ...c.actions]);
  const equal = L.stateHash(s) === c.finalHash;
  check(equal, `${ck} replay differs`);
  // Selected trace: the chain log from the decision season on, with waker IDs (listener of each waker entry).
  const fromSeason = h.decision.season;
  const log = s.chainLog.filter((e) => e.season >= fromSeason && e.season <= fromSeason + 1).map((e) => ({ season: e.season, wave: e.wave, id: e.listenerId, name: e.name, trigger: e.event, origin: e.origin,
    targets: e.targets, fizzled: e.fizzled, base: e.base, absorbed: e.absorbed ?? 0, own: e.own, value: e.value, wakers: e.wakers.map((w) => w.listenerId) }));
  const file = path.join(EV, 'traces', ck.replaceAll(':', '_') + '.json');
  fs.writeFileSync(file, JSON.stringify({ key: ck, siteDiff6: row.diff.site['end 6'], decision: h.decision.op, armActions: c.rec.actions, rootBy: c.rootBy, victimFate: c.victimFate, successorFate: c.successorFate, chain: log }, null, 1));
  replays.push({ key: ck, equal, traceHash: L.sha(fs.readFileSync(file)).slice(0, 8) });
  await pacer.tick();
}
check(replays.length === 4, 'fewer than 4 replays');
await pacer.finish();
const out = { pass: fails.length === 0, fails, slots: { H: n('H:'), D: n('D:'), C: n('C:') }, handReport, replays, soil: 'checked zero after every season in run.mjs (a nonzero cell throws and fails the slot); 0 failed slots', cpu: pacer.report() };
fs.writeFileSync(path.join(EV, 'audit.json'), JSON.stringify(out, null, 1));
console.log(JSON.stringify({ pass: out.pass, fails: fails.slice(0, 10), nFails: fails.length, slots: out.slots, handReport, replays, cpu: { wallMs: out.cpu.wallMs, cpuMs: out.cpu.cpuMs, peak: out.cpu.peak1sMsUpperBound, pauses: out.cpu.pauses } }, null, 1));
