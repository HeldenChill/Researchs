// Seven matched control pairs (controls brief section 3) with experiment-local tracing (section 4).
// Engine untouched: tracing hooks only observe (stats.maxWaves setter = end of each runWaves call; events array push).
// Ledger: evidence-v3/ledger.json, one slot per execution, written BEFORE engine entry. Spent slots are never reused.
// Run: node controls.mjs            (executes every unused slot in order, 14 cases then 4 replays, paced)
import fs from 'node:fs';
import crypto from 'node:crypto';
import { CONFIG } from '../../../src/config.js';
import { makeState, placeTree, canPlace } from '../../../src/board.js';
import { startSeason, endSeason, play, placeStep, availableSeeds } from '../../../src/economy.js';
import { effectiveN } from '../../../src/rules.js';
import { makePacer } from './pacer.mjs';

const OUT = 'evidence-v3', LEDGER = `${OUT}/ledger.json`;
const CFG = { ...CONFIG, boardSize: 5, chainMode: 'waves', scoring: 'd', soilModel: 'scalar', seasonMode: 'multi', presetSet: 'reaction', mutationChance: 0 };
const G = (name, tags, rule, extra = {}) => ({ name, tags, lifespan: 10, breedAge: 99, breedCooldown: 3, rules: [rule], ...extra });
const INERT = { when: { always: true }, reach: { range: 0 }, do: [] }; // aura with no steps: never listens, changes nothing
const writeJson = (p, o) => { fs.writeFileSync(`${p}.tmp`, JSON.stringify(o, null, 1)); fs.renameSync(`${p}.tmp`, p); };
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

// ---- Tracing ----
function snap(s) {
  return {
    season: s.season, vitality: s.vitality, energy: s.energy, placements: s.placementsThisSeason,
    trees: s.trees.map((t) => ({ id: t.id, name: t.genome.name, x: t.x, y: t.y, age: t.age, lifespan: t.genome.lifespan, cooldown: t.cooldown, countdown: [...t.countdown] })),
    snags: [...s.cells.values()].filter((c) => c.snag).map((c) => ({ x: c.x, y: c.y, blight: c.snag.blight, fromId: c.snag.fromId })),
    store: s.store.map((it) => ({ id: it.id, bornSeason: it.bornSeason, name: it.genome.name })),
    soil: [...s.cells.values()].map((c) => c.soil).join(','),
  };
}

function instrument(s, caseId) {
  const tr = { case: caseId, runs: [], events: [], marks: [] };
  let scope = 'setup', runInScope = 0, lastLen = 0, vBefore = s.vitality, before = snap(s);
  const ids = new Map();
  const wrap = (a) => { const push = a.push.bind(a); a.push = (...x) => { for (const e of x) tr.events.push({ seq: tr.events.length, scope, type: e.type, sourceId: e.sourceId, affectedId: e.affectedId, cell: e.cell, origin: e.origin, _by: e.by }); return push(...x); }; return a; };
  let evArr = wrap(s.events);
  Object.defineProperty(s, 'events', { get: () => evArr, set: (a) => { evArr = wrap(a); }, enumerable: true, configurable: true });
  let mw = s.stats.maxWaves;
  Object.defineProperty(s.stats, 'maxWaves', { get: () => mw, set: (v) => { mw = v; onRunEnd(); }, enumerable: true, configurable: true });
  function onRunEnd() {
    const entries = s.chainLog.slice(lastLen); lastLen = s.chainLog.length;
    const label = runInScope ? `${scope}#${runInScope + 1}` : scope; runInScope++;
    const runId = `${caseId}:s${before.season}:${label}`;
    for (const e of entries) ids.set(e, `${runId}:w${e.wave}:t${e.listenerId}:r${e.rule}`);
    const startTrees = new Map(before.trees.map((t) => [`${t.x},${t.y}`, t.id]));
    const after = snap(s);
    tr.runs.push({ id: runId, scope: label, vitalityBefore: vBefore, vitalityAfter: s.vitality, before, after,
      fires: entries.map((e) => ({ id: ids.get(e), wave: e.wave, tree: e.listenerId, name: e.name, rule: e.rule, trigger: e.event, origin: e.origin,
        targets: e.targets.map((c) => ({ cell: c, treeAtRunStart: startTrees.get(c) ?? null })), fizzled: e.fizzled,
        base: e.base, absorbed: e.absorbed ?? 0, own: e.own, value: e.value, wakers: e.wakers.map((w) => ids.get(w) ?? 'unknown') })) });
    for (const ev of tr.events) if ('_by' in ev) { ev.byFire = ev._by ? ids.get(ev._by) ?? 'unknown' : null; delete ev._by; }
    vBefore = s.vitality; before = after;
  }
  return {
    tr,
    scope(name) { scope = name; runInScope = 0; vBefore = s.vitality; before = snap(s); tr.marks.push({ at: name, state: before }); },
    mark(name, extra = {}) { tr.marks.push({ at: name, state: snap(s), ...extra }); },
    close() { for (const ev of tr.events) if ('_by' in ev) { ev.byFire = ev._by ? 'outside run' : null; delete ev._by; } return tr; },
  };
}

// ---- Cases: each arm returns { setup, prediction, trace, observed } ----
const ACT = (tags, filter, cd) => ({ when: { every: 1 }, reach: { range: 1 }, filter: { tags: [filter] }, do: [{ verb: 'activate' }] });
const SCORER = { when: { every: 4 }, reach: { range: 0 }, do: [{ verb: 'add', amount: 10 }] };

const CASES = {
  // C1: only the listener's reach shape changes.
  'C1-square': () => c1({ range: 1 }), 'C1-cross': () => c1({ range: 1, shape: 'cross' }),
  'C2-due': () => c2(1), 'C2-late': () => c2(3),
  'C3-on': () => c3(true), 'C3-off': () => c3(false),
  'C4-on': () => c4(true), 'C4-off': () => c4(false),
  'C5-on': () => c5(true), 'C5-off': () => c5(false),
  'C6-on': () => c6(true), 'C6-off': () => c6(false),
  'C7-on': () => c7(true), 'C7-off': () => c7(false),
};

function c1(reach) {
  const s = makeState(101, CFG), io = instrument(s, 'C1');
  startSeason(s);
  placeTree(s, G('Act', ['broadleaf'], ACT('broadleaf', 'conifer')), 1, 2, { age: 3, countdown: [1] });
  const h = placeTree(s, G('Hawthorn', ['conifer'], { when: { on: 'activate' }, reach, do: [{ verb: 'add', amount: 5 }] }), 2, 2, { age: 3 });
  placeTree(s, G('X', ['broadleaf'], INERT), 3, 2, { age: 3 });
  placeTree(s, G('Y', ['broadleaf'], INERT), 3, 3, { age: 3 });
  io.scope('end'); endSeason(s);
  const tr = io.close(), hf = tr.runs.flatMap((r) => r.fires).filter((f) => f.tree === h.id);
  return { setup: 'synthetic board; Act (1,2) activates conifer in range 1; Hawthorn (2,2) neighbours Act (orth), X (3,2 orth), Y (3,3 diag)',
    prediction: reach.shape ? 'Hawthorn base 10 (Act, X)' : 'Hawthorn base 15 (Act, X, Y)', trace: tr,
    observed: { hawthornFires: hf.map((f) => ({ id: f.id, base: f.base, targets: f.targets.map((t) => t.cell), wakers: f.wakers })), vitality: s.vitality } };
}

function c2(bCountdown) {
  const s = makeState(102, CFG), io = instrument(s, 'C2');
  startSeason(s);
  placeTree(s, G('A', ['broadleaf'], ACT('broadleaf', 'flowering')), 1, 2, { age: 3, countdown: [1] });
  const S = placeTree(s, G('S', ['flowering', 'conifer'], SCORER), 2, 2, { age: 3, countdown: [4] });
  placeTree(s, G('B', ['flowering'], ACT('flowering', 'conifer')), 2, 1, { age: 3, countdown: [bCountdown] });
  io.scope('end'); endSeason(s);
  const tr = io.close(), sf = tr.runs.flatMap((r) => r.fires).filter((f) => f.tree === S.id);
  return { setup: `synthetic; A (1,2) activates flowering B and S; B (2,1) activates conifer S only; S (2,2) every 4, countdown 4; B countdown ${bCountdown}`,
    prediction: bCountdown === 1 ? 'S fires once with 2 wakers (A, B), value 20, shares 10 each' : 'S fires once with 1 waker (A), value 10; B calls S a wave later and is ignored',
    trace: tr, observed: { sFires: sf.map((f) => ({ id: f.id, wave: f.wave, wakers: f.wakers, value: f.value })), vitality: s.vitality } };
}

function c3(on) {
  const s = makeState(103, CFG), io = instrument(s, 'C3');
  startSeason(s);
  const T = placeTree(s, G('T', ['broadleaf'], { when: { every: 3 }, reach: { range: 0 }, do: [{ verb: 'add', amount: 10 }] }), 2, 2, { age: 3, countdown: [3] });
  placeTree(s, G('Caller', ['broadleaf'], { when: { on: 'planted' }, reach: { range: 1 }, do: on ? [{ verb: 'activate' }] : [] }), 2, 1, { age: 3 });
  const cd = [];
  const note = (at) => { cd.push({ at, season: s.season, countdown: T.countdown[0], vitality: s.vitality }); io.mark(at); };
  note('before placement');
  io.scope('place1'); placeStep(s, G('P', ['broadleaf'], INERT), 1, 1); note('after placement');
  io.scope('end'); endSeason(s); note('after season 0 end');
  for (let k = 1; k <= 2; k++) { startSeason(s); io.scope('end'); endSeason(s); note(`after season ${k} end`); }
  return { setup: 'multi mode; placement through placeStep (the engine step play() runs; first placement costs 0) at (1,1); Caller (2,1) hears planted; T (2,2) every 3, countdown 3',
    prediction: on ? 'T fires in the placement run (+10), countdown stays 3, then 2, 1, natural fire at season 2 end' : 'no placement fire; countdown 3, 2, 1, natural fire at season 2 end',
    trace: io.close(), observed: { countdowns: cd, tFires: s.chainLog.filter((e) => e.listenerId === T.id).map((e) => ({ season: e.season, event: e.event, origin: e.origin })) } };
}

function c4(on) {
  const s = makeState(104, CFG), io = instrument(s, 'C4');
  startSeason(s);
  const R = placeTree(s, G('R', ['broadleaf'], ACT('broadleaf', 'flowering')), 0, 2, { age: 3, countdown: [1] });
  const Q = placeTree(s, G('Q', ['flowering'], { when: { on: 'activate' }, reach: { range: 1 }, filter: { tags: ['conifer'] }, do: [{ verb: 'activate' }] }), 1, 2, { age: 3 });
  placeTree(s, G('S', ['conifer'], SCORER), 2, 2, { age: 3, countdown: [4] });
  placeTree(s, G('Bst', ['broadleaf'], { when: { always: true }, reach: { range: 1, shape: 'diagonal' }, do: on ? [{ verb: 'boost', amount: 0.5 }] : [] }), 0, 3, { age: 3 });
  io.scope('end'); endSeason(s);
  const tr = io.close(), fires = tr.runs.flatMap((r) => r.fires);
  return { setup: 'synthetic; R (0,2) activates Q (1,2); Q (zero base) activates S (2,2); diagonal boost from (0,3) covers Q only',
    prediction: on ? 'Q own 1.5, absorbed 10, value 15; R root credit 15' : 'Q own 1, value 10; R root credit 10', trace: tr,
    observed: { R: fires.filter((f) => f.tree === R.id).map((f) => ({ absorbed: f.absorbed, own: f.own, value: f.value, wakers: f.wakers })),
      Q: fires.filter((f) => f.tree === Q.id).map((f) => ({ base: f.base, absorbed: f.absorbed, own: f.own, value: f.value, wakers: f.wakers })), vitality: s.vitality } };
}

function c5(on) {
  const s = makeState(105, CFG), io = instrument(s, 'C5');
  placeTree(s, G('Willow', ['broadleaf'], { when: { always: true }, reach: { range: 1 }, do: on ? [{ verb: 'modify', what: 'timer', by: -1 }] : [] }), 1, 2, { age: 0 });
  const O = placeTree(s, G('Oak', ['broadleaf'], { when: { every: 2 }, reach: { range: 1 }, filter: { tags: ['broadleaf'] }, do: [{ verb: 'add', amount: 10 }] }), 2, 2, { age: 3, countdown: [2] });
  const per = [];
  for (let k = 0; k < 4; k++) {
    startSeason(s);
    const cdBefore = O.countdown[0], n = effectiveN(s, O, 0), v0 = s.vitality, f0 = s.chainLog.length;
    io.scope('end'); endSeason(s);
    const fires = s.chainLog.slice(f0).filter((e) => e.listenerId === O.id);
    per.push({ season: k, countdownBefore: cdBefore, effectivePeriod: n, countdownAfter: O.countdown[0], fires: fires.length,
      productiveFires: fires.filter((e) => e.base > 0).length, targets: fires.map((e) => e.targets), gained: s.vitality - v0, willowAlive: s.trees.some((t) => t.genome.name === 'Willow') });
  }
  return { setup: 'synthetic; Willow (1,2) broadleaf body kept in both arms, age 0 lifespan 10; Oak (2,2) every 2, countdown 2, filter broadleaf',
    prediction: on ? 'period 1: 4 fires, 4 productive' : 'period 2: 2 fires (seasons 1 and 3), 2 productive', trace: io.close(), observed: { perSeason: per } };
}

function c6(on) {
  const s = makeState(106, CFG), io = instrument(s, 'C6');
  const L = placeTree(s, G('Linden', ['broadleaf'], { when: { every: 1 }, reach: { range: 1 }, pick: 1, do: on ? [{ verb: 'change', op: 'create child' }] : [] }, { lifespan: 8 }), 1, 2, { age: 3, countdown: [1] });
  const M = placeTree(s, G('M', ['broadleaf'], INERT), 2, 2, { age: 3 });
  const per = [];
  for (let k = 0; k < 2; k++) {
    startSeason(s);
    const usableAtStart = availableSeeds(s).map((it) => it.id), lf = [L.genome.lifespan, M.genome.lifespan];
    io.scope('end'); endSeason(s);
    per.push({ season: k, usableAtSeasonStart: usableAtStart, lifespansBefore: lf, lifespansAfter: [L.genome.lifespan, M.genome.lifespan],
      birthEventsSoFar: io.tr.events.filter((e) => e.type === 'birth').length, store: s.store.map((it) => ({ id: it.id, bornSeason: it.bornSeason, usableFromSeason: it.bornSeason + 1 })) });
  }
  return { setup: 'multi mode; Linden (1,2) forced birth with M (2,2); breedAge 99 on both blocks board breeding',
    prediction: on ? 'each season: birth event, both lifespans -1, child in store with bornSeason = that season, usable from the next season' : 'no birth, no cost, empty store',
    trace: io.close(), observed: { perSeason: per } };
}

function c7(on) {
  const s = makeState(107, CFG), io = instrument(s, 'C7');
  startSeason(s);
  const card = (n) => ({ id: n, genome: G(`Card${n}`, ['broadleaf'], INERT), bornSeason: -1 });
  s.store = [card(1), card(2), card(3)]; s.nextStoreId = 4; // synthetic: store pre-filled with seeds from before the game
  placeTree(s, G('K', ['broadleaf'], { when: { on: 'planted' }, reach: { range: 1 }, filter: { tags: ['conifer'] }, do: [{ verb: 'change', op: 'remove' }] }), 1, 2, { age: 3 });
  placeTree(s, G('V', ['conifer'], INERT), 2, 2, { age: 1 });
  placeTree(s, G('Rw', ['flowering'], { when: { on: 'death' }, reach: { range: 1 }, filter: { tags: ['deadwood'] }, do: on ? [{ verb: 'change', op: 'remove' }] : [] }), 3, 2, { age: 3 });
  io.scope('place1');
  const p1 = play(s, { from: 'store', id: 1, x: 1, y: 1 });
  io.mark('after placement 1', { cell22: { plantable: canPlace(s, 2, 2) } });
  io.scope('place2');
  const pre = snap(s);
  const p2 = play(s, { from: 'store', id: 2, x: 2, y: 2, pay: [3] });
  io.mark('after placement 2 attempt');
  const post = snap(s);
  return { setup: 'multi mode, synthetic store of 3 seeds born before season 0; placement 1 at (1,1) wakes K, which removes young conifer V at (2,2); Rw (3,2) hears death',
    prediction: on ? 'snag cleared in placement 1 run; placement 2 on (2,2) accepted at cost 1 paid by seed 3' : 'blight snag stays; placement 2 rejected "cell taken", state unchanged',
    trace: io.close(), observed: { play1: p1, play2: p2, energyBefore: pre.energy, energyAfter: post.energy, storeBefore: pre.store.map((x) => x.id), storeAfter: post.store.map((x) => x.id),
      cell22Before: { tree: pre.trees.find((t) => t.x === 2 && t.y === 2)?.name ?? null, snag: pre.snags.find((x) => x.x === 2 && x.y === 2) ?? null },
      cell22After: { tree: post.trees.find((t) => t.x === 2 && t.y === 2)?.name ?? null, snag: post.snags.find((x) => x.x === 2 && x.y === 2) ?? null },
      unchangedOnReject: p2.ok ? null : JSON.stringify(pre) === JSON.stringify(post) } };
}

// ---- Ledger and execution ----
const SLOTS = [...Object.keys(CASES).map((c) => ({ slot: c, kind: 'case', runs: c })),
  ...['C2-due', 'C2-late', 'C4-on', 'C7-on'].map((c, i) => ({ slot: `R${i + 1}`, kind: 'replay', runs: c }))];
fs.mkdirSync(`${OUT}/traces`, { recursive: true });
if (!fs.existsSync(LEDGER)) writeJson(LEDGER, { cap: { cases: 14, replays: 4 }, note: 'historical report-1 fixture executions (38) are separate and not counted here', slots: SLOTS.map((s) => ({ ...s, status: 'unused' })) });
const ledger = JSON.parse(fs.readFileSync(LEDGER, 'utf8'));
const pacer = makePacer();

for (const slot of ledger.slots) {
  if (slot.status !== 'unused') continue; // spent slots are never reused; no silent retry
  slot.status = 'started'; slot.startedAt = new Date().toISOString();
  writeJson(LEDGER, ledger); // logged before engine entry
  try {
    const result = CASES[slot.runs]();
    const traceText = JSON.stringify(result);
    writeJson(`${OUT}/traces/${slot.slot}.json`, result);
    slot.status = 'done'; slot.traceSha256 = sha(traceText);
    const soilFixed = result.trace.runs.every((r) => r.before.soil === r.after.soil) && result.trace.marks.every((m) => m.state.soil === result.trace.marks[0].state.soil);
    slot.soilUnchanged = soilFixed;
    if (slot.kind === 'replay') {
      const orig = ledger.slots.find((x) => x.kind === 'case' && x.runs === slot.runs);
      slot.replayEqual = orig?.traceSha256 === slot.traceSha256;
    }
  } catch (e) {
    slot.status = 'failed'; slot.error = String(e?.stack ?? e);
  }
  slot.endedAt = new Date().toISOString();
  writeJson(LEDGER, ledger);
  await pacer.tick();
}
await pacer.finish();
const cpu = pacer.report();
writeJson(`${OUT}/controls-cpu.json`, { command: 'node controls.mjs', childProcesses: 'none', cpu });
console.log(JSON.stringify({ slots: ledger.slots.map((s) => `${s.slot} ${s.status}${s.replayEqual !== undefined ? ' replayEqual=' + s.replayEqual : ''}${s.soilUnchanged === false ? ' SOIL CHANGED' : ''}`), cpu }, null, 1));
