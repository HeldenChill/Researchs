// Supervisor: live HWMonitor CSV -> thermal gate -> one short batch at a time to one low-priority worker.
// Usage: node supervise.mjs --csv <log.csv> --time-col <name> --temp-cols "<name>|<name>" --job census|mock --out <dir>
// Column names come from the live preflight (inspect the real header first). Raw hardware logs are never copied.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fork } from 'node:child_process';
import { initGate, onSamples, check, canDispatch } from './gate.mjs';

const arg = (k) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : undefined; };
const csv = arg('csv'), timeCol = arg('time-col'), tempCols = (arg('temp-cols') ?? '').split('|').filter(Boolean);
const job = arg('job') ?? 'census', out = path.resolve(arg('out') ?? `out/${job}`);
const BATCH_TIMEOUT_MS = 3_000;
if (!csv || !timeCol || !tempCols.length) { console.error('need --csv, --time-col, --temp-cols'); process.exit(2); }
fs.mkdirSync(out, { recursive: true });

// ---- CSV tail: read only bytes appended since the last poll ----
let offset = fs.statSync(csv).size, partial = '', header = null;
const headerLine = fs.readFileSync(csv, 'utf8').split(/\r?\n/)[0];
header = headerLine.split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
const ti = header.indexOf(timeCol), tis = tempCols.map((c) => header.indexOf(c));
if (ti < 0 || tis.some((i) => i < 0)) { console.error('column not in header:', header.join(' | ')); process.exit(2); }

function newSamples() {
  const size = fs.statSync(csv).size;
  if (size < offset) return [{ ts: NaN, temp: NaN }]; // file truncated or rotated: invalid feed
  if (size === offset) return [];
  const fd = fs.openSync(csv, 'r'), buf = Buffer.alloc(size - offset);
  fs.readSync(fd, buf, 0, buf.length, offset); fs.closeSync(fd);
  offset = size;
  const lines = (partial + buf.toString('utf8')).split(/\r?\n/);
  partial = lines.pop();
  return lines.filter(Boolean).map((l) => {
    const f = l.split(',').map((x) => x.trim().replace(/^"|"$/g, ''));
    return { ts: Date.parse(f[ti]), temp: Math.max(...tis.map((i) => parseFloat(f[i]))) };
  });
}

// ---- Worker lifecycle: killed on any pause or stop; an interrupted batch is discarded ----
let worker = null, inFlight = null, nextAt = 0, finished = false, batches = 0;
function spawn() {
  worker = fork(path.join(import.meta.dirname, 'census-worker.mjs'), [job, out], { stdio: 'inherit' });
  try { os.setPriority(worker.pid, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { halt(`cannot lower worker priority: ${e.message}`); }
  worker.on('message', (m) => {
    if (m.ready) return;
    clearTimeout(inFlight); inFlight = null;
    if (job !== 'mock') save(m);
    batches++;
    nextAt = Date.now() + g.restMs;
    if (m.done) { finished = true; halt('done'); }
  });
  worker.on('exit', () => { worker = null; if (inFlight) { clearTimeout(inFlight); inFlight = null; } });
}
function kill() { if (worker) { worker.kill(); worker = null; } if (inFlight) { clearTimeout(inFlight); inFlight = null; } }
function save(b) { // atomic: write temp, then rename
  const f = path.join(out, `b${String(b.start).padStart(6, '0')}.json`);
  fs.writeFileSync(`${f}.tmp`, JSON.stringify(b)); fs.renameSync(`${f}.tmp`, f);
}

const g = initGate(Date.now());
let lastBatchFile = null;
function halt(reason) {
  kill();
  clearInterval(timer);
  const files = fs.readdirSync(out).filter((f) => /^b\d+\.json$/.test(f)).sort();
  lastBatchFile = files.at(-1) ?? null;
  const m = { job, stopReason: finished ? 'done' : (g.reason ?? reason), peakC: g.peak, pauses: g.pauses, batches, lastCheckpoint: lastBatchFile,
    monitor: { csv: path.basename(csv), timeCol, tempCols }, node: process.version, at: new Date().toISOString() };
  fs.writeFileSync(path.join(out, 'run-summary.json'), JSON.stringify(m, null, 2));
  console.log(JSON.stringify(m));
  process.exit(finished ? 0 : 1);
}

const timer = setInterval(() => {
  const now = Date.now();
  try { onSamples(g, newSamples(), now); } catch (e) { g.mode = 'stopped'; g.reason = `monitor error: ${e.message}`; }
  check(g, now);
  if (g.mode === 'stopped') return halt(g.reason);
  if (!canDispatch(g)) { kill(); return; } // pause: interrupt compute now, keep monitoring
  if (!worker) { spawn(); nextAt = now + g.restMs; return; }
  if (!inFlight && now >= nextAt) {
    worker.send('batch');
    inFlight = setTimeout(() => { g.mode = 'stopped'; g.reason = 'worker timeout'; halt('worker timeout'); }, BATCH_TIMEOUT_MS);
  }
}, 1000);
process.on('SIGINT', () => halt('interrupted by owner'));
process.on('uncaughtException', (e) => { kill(); console.error(e); process.exit(1); }); // never leave compute running
