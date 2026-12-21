// Compute worker, forked by supervise.mjs at below-normal priority. Never runs on its own.
// One batch = at most BUDGET_MS of work, then reply and wait. Exits when the supervisor link drops.
import fs from 'node:fs';
import path from 'node:path';
import { enumerate, classify } from '../../tree-generation/lib.mjs';

const BUDGET_MS = 900;
process.on('disconnect', () => process.exit(0)); // monitor heartbeat lost

const job = process.argv[2];
const dir = process.argv[3];
let gen, index = 0, seen = new Set();

function init() {
  if (job === 'mock') return; // mock: busy loop only, for supervisor tests
  // Resume by stable key: raw enumeration index. Saved batches give the next index and the seen keys.
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^b\d+\.json$/.test(f)) : [];
  for (const f of files) {
    const b = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    index = Math.max(index, b.end);
    for (const r of b.rows) if (!r.dup) seen.add(r.key);
  }
  gen = enumerate();
  for (let i = 0; i < index; i++) gen.next();
}

function batch() {
  const t0 = performance.now();
  if (job === 'mock') { while (performance.now() - t0 < BUDGET_MS); return { mock: true }; }
  const start = index, rows = [];
  let done = false;
  while (performance.now() - t0 < BUDGET_MS) {
    const n = gen.next();
    if (n.done) { done = true; break; }
    const c = classify(n.value);
    const dup = seen.has(c.key);
    if (!dup) seen.add(c.key);
    rows.push({ i: index++, key: c.key, dup, status: c.status, reason: c.reason ?? null, rule: c.rule ? JSON.stringify(c.rule) : null,
      hears: c.hears, emits: c.emits, outputs: c.outputs });
  }
  return { start, end: index, rows, done, ms: performance.now() - t0 };
}

init();
process.on('message', (m) => { if (m === 'batch') process.send(batch()); });
process.send({ ready: true, index });
