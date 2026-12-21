// Replacement executions (brief ...-replacements). Executes ONLY validated inputs (evidence-v4/inputs.json).
// Ledger evidence-v4/ledger.json: 8 case slots + R1 (C2-late) + R2 (C6-on); each slot logged with its input hash before engine entry.
// Spent slots are never reused. A replay runs only if its case completed and passed its setup check.
// Run: node controls-v4.mjs
import fs from 'node:fs';
import crypto from 'node:crypto';
import { CONFIG } from '../../../src/config.js';
import { makeState, placeTree } from '../../../src/board.js';
import { startSeason, endSeason, play, availableSeeds } from '../../../src/economy.js';
import { instrument } from './trace-v4.mjs';
import { makePacer } from './pacer.mjs';

const OUT = 'evidence-v4', LEDGER = `${OUT}/ledger.json`;
const sha = (x) => crypto.createHash('sha256').update(x).digest('hex');
const writeJson = (p, o) => { fs.writeFileSync(`${p}.tmp`, JSON.stringify(o, null, 1)); fs.renameSync(`${p}.tmp`, p); };
const { validated, inputs } = JSON.parse(fs.readFileSync(`${OUT}/inputs.json`, 'utf8'));
if (!validated) throw new Error('inputs not validated: run validate-v4.mjs first');
for (const [k, v] of Object.entries(inputs)) if (sha(JSON.stringify(v.setup)) !== v.sha256) throw new Error(`input hash mismatch: ${k}`);

function execute(slotCase, setup) {
  const s = makeState(setup.seed, { ...CONFIG, ...setup.cfg });
  const io = instrument(s, slotCase);
  s.store = structuredClone(setup.store); // synthetic seeds born before season 0
  s.nextStoreId = Math.max(0, ...s.store.map((x) => x.id)) + 1;
  for (const t of setup.trees) placeTree(s, { name: t.name, tags: [...t.tags], lifespan: t.lifespan, breedAge: t.breedAge, breedCooldown: t.breedCooldown, rules: [structuredClone(t.rule)] },
    t.x, t.y, { age: t.age, ...(t.countdown !== undefined ? { countdown: [t.countdown] } : {}) });
  io.mark('setup');
  const plays = [];
  let place = 0;
  for (const a of setup.schedule) {
    if (a.do === 'startSeason') startSeason(s);
    else if (a.do === 'endSeason') { io.scope('end'); endSeason(s); }
    else if (a.do === 'play') { io.scope(`place${++place}`); const before = { energy: s.energy, store: s.store.map((x) => x.id) }; const r = play(s, { from: a.from, id: a.id, x: a.x, y: a.y, pay: a.pay });
      plays.push({ action: a, result: r, before, after: { energy: s.energy, store: s.store.map((x) => x.id) } }); }
    else if (a.do === 'mark') io.mark(a.label, { availableSeeds: availableSeeds(s).map((x) => x.id) });
  }
  return { trace: io.close(), plays };
}

// Setup checks after execution: a failed one means a mistaken setup, not an engine result.
function setupCheck(c, r) {
  const fires = r.trace.runs.flatMap((x) => x.fires), ev = r.trace.events;
  const fired = (name, trig) => fires.some((f) => f.name === name && (!trig || f.trigger === trig));
  switch (c) {
    case 'C2-due': return fired('A', 'timer') && fired('B', 'timer') && !fired('S', 'timer') ? 'ok' : 'A and B must timer-fire, S must not';
    case 'C2-late': return fired('A', 'timer') && !fired('B', 'timer') && !fired('S', 'timer') ? 'ok' : 'A must timer-fire, B and S must not';
    case 'C3-on': case 'C3-off': return r.trace.runs.some((x) => x.scope === 'place1' && x.fires.some((f) => f.name === 'Caller')) ? 'ok' : 'Caller did not wake at placement';
    case 'C6-on': return r.trace.runs.some((x) => x.pendingBirths.some((b) => b.partner === 2)) && fired('Linden') ? 'ok' : 'no forced birth with M';
    case 'C6-off': return fired('Linden') && !ev.some((e) => e.type === 'birth') ? 'ok' : 'Linden must fire without birth';
    case 'C7-on': case 'C7-off': {
      const death = ev.find((e) => e.type === 'death' && e.sourceId === 2 && e.scope === 'place1');
      const snagAfterDeath = r.trace.runs.find((x) => x.scope === 'place1');
      return death && snagAfterDeath ? 'ok' : 'victim V not removed by K at placement 1';
    }
  }
  return 'unknown case';
}

const SLOTS = [...Object.keys(inputs).map((c) => ({ slot: c, kind: 'case', runs: c })), { slot: 'R1', kind: 'replay', runs: 'C2-late' }, { slot: 'R2', kind: 'replay', runs: 'C6-on' }];
if (!fs.existsSync(LEDGER)) writeJson(LEDGER, { cap: { cases: 8, replays: 2 }, note: 'report-3 slots (18) and report-1 executions (38) are closed and separate', slots: SLOTS.map((s) => ({ ...s, status: 'unused' })) });
const ledger = JSON.parse(fs.readFileSync(LEDGER, 'utf8'));
fs.mkdirSync(`${OUT}/traces`, { recursive: true });
const pacer = makePacer();

for (const slot of ledger.slots) {
  if (slot.status !== 'unused') continue;
  if (slot.kind === 'replay') {
    const orig = ledger.slots.find((x) => x.kind === 'case' && x.runs === slot.runs);
    if (orig?.status !== 'done' || orig.setupCheck !== 'ok') { slot.status = 'left unused'; slot.reason = `case ${slot.runs} not completed and valid`; writeJson(LEDGER, ledger); continue; }
  }
  slot.status = 'started'; slot.inputSha256 = inputs[slot.runs].sha256; slot.startedAt = new Date().toISOString();
  writeJson(LEDGER, ledger); // persisted before engine entry
  try {
    const r = execute(slot.runs, inputs[slot.runs].setup);
    const text = JSON.stringify(r);
    writeJson(`${OUT}/traces/${slot.slot}.json`, r);
    slot.status = 'done'; slot.traceSha256 = sha(text); slot.setupCheck = setupCheck(slot.runs, r);
    slot.soilUnchanged = r.trace.runs.every((x) => x.before.soil === x.after.soil) && r.trace.marks.every((m) => m.state.soil === r.trace.marks[0].state.soil);
    if (slot.kind === 'replay') slot.replayEqual = ledger.slots.find((x) => x.kind === 'case' && x.runs === slot.runs).traceSha256 === slot.traceSha256;
  } catch (e) { slot.status = 'failed'; slot.error = String(e?.stack ?? e); }
  slot.endedAt = new Date().toISOString();
  writeJson(LEDGER, ledger);
  await pacer.tick();
}
await pacer.finish();
writeJson(`${OUT}/controls-cpu.json`, { command: 'node controls-v4.mjs', childProcesses: 'none', cpu: pacer.report() });
console.log(JSON.stringify(ledger.slots.map((s) => `${s.slot} ${s.status} setup=${s.setupCheck ?? '-'}${s.replayEqual !== undefined ? ' replayEqual=' + s.replayEqual : ''}${s.soilUnchanged === false ? ' SOIL CHANGED' : ''}${s.reason ? ' ' + s.reason : ''}`), null, 1));
console.log(JSON.stringify(pacer.report()));
