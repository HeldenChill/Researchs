// Independent checks on the new control traces (controls brief section 4) and the observed return graph.
// Reads evidence-v3/traces/*.json and ledger.json only. No engine imports. Run: node verify.mjs
import fs from 'node:fs';
import crypto from 'node:crypto';
import { makePacer } from './pacer.mjs';

const OUT = process.argv[2] ?? 'evidence-v3', pacer = makePacer();
const ledger = JSON.parse(fs.readFileSync(`${OUT}/ledger.json`, 'utf8'));
const fails = [], returns = [], perCase = {};
const near = (a, b) => Math.abs(a - b) < 1e-9;
const fail = (slot, msg) => fails.push(`${slot}: ${msg}`);

for (const slot of ledger.slots) {
  if (slot.status !== 'done') { perCase[slot.slot] = { status: slot.status }; continue; }
  const text = fs.readFileSync(`${OUT}/traces/${slot.slot}.json`, 'utf8');
  const sha = crypto.createHash('sha256').update(JSON.stringify(JSON.parse(text))).digest('hex');
  if (sha !== slot.traceSha256) fail(slot.slot, 'trace file hash differs from ledger');
  const { trace } = JSON.parse(text);
  let fires = 0, rootRuns = 0;
  for (const run of trace.runs) {
    const byId = new Map(run.fires.map((f) => [f.id, f]));
    if (byId.size !== run.fires.length) fail(slot.slot, `${run.id}: duplicate fire IDs`);
    const incoming = new Map(run.fires.map((f) => [f.id, 0]));
    let root = 0;
    for (const f of run.fires) {
      fires++;
      const w = new Set(f.wakers);
      if (w.size !== f.wakers.length) fail(slot.slot, `${f.id}: repeated waker`);
      for (const id of w) {
        const caller = byId.get(id);
        if (!caller) fail(slot.slot, `${f.id}: waker ${id} not in this run`);
        else if (caller.wave >= f.wave) fail(slot.slot, `${f.id}: waker ${id} not in an earlier wave`);
      }
      const m = Math.max(1, w.size), expect = (f.base + f.absorbed) * f.own * m;
      if (!near(f.value, expect)) fail(slot.slot, `${f.id}: value ${f.value} != (base + absorbed) x own x m = ${expect}`);
      if (w.size) for (const id of w) { const share = f.value / w.size; incoming.set(id, incoming.get(id) + share); returns.push({ case: slot.slot, from: f.id, to: id, share }); }
      else root += f.value;
    }
    for (const f of run.fires) if (!near(incoming.get(f.id), f.absorbed)) fail(slot.slot, `${f.id}: absorbed ${f.absorbed} != incoming shares ${incoming.get(f.id)}`);
    if (!near(root, run.vitalityAfter - run.vitalityBefore)) fail(slot.slot, `${run.id}: root credit ${root} != Vitality change ${run.vitalityAfter - run.vitalityBefore}`);
    if (run.before.soil !== run.after.soil) fail(slot.slot, `${run.id}: soil changed`);
    rootRuns++;
  }
  perCase[slot.slot] = { status: 'done', runs: rootRuns, fires, replayEqual: slot.replayEqual ?? null };
  await pacer.tick();
}
await pacer.finish();
const result = { checks: fails.length ? fails : ['all pass'], perCase, returnEdges: returns.length, cpu: pacer.report() };
fs.writeFileSync(`${OUT}/returns.json`, JSON.stringify({ note: 'observed return graph: each fire -> each actual in-run waker, with its equal share', edges: returns }, null, 1));
fs.writeFileSync(`${OUT}/verify.json`, JSON.stringify(result, null, 1));
console.log(JSON.stringify(result, null, 1));
