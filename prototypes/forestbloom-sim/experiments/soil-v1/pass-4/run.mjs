// 504 matched games. Run: node run.mjs   (writes games.jsonl; refuses to overwrite unless --force)
import { isMainThread, parentPort, Worker } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { writeFileSync, existsSync } from 'node:fs';
import { simulate, MODES, ARM } from './transport.mjs';
export const groups = { farmer: 30, plan8: 12 }, deltas = [0.5, 0.75], reaches = Object.keys(ARM);
export const cases = Object.entries(groups).flatMap(([bot, n]) => deltas.flatMap((d) => reaches.flatMap((r) => Array.from({ length: n }, (_, i) => MODES.map((m) => [1301 + i, bot, d, r, m])).flat())));
if (!isMainThread) parentPort.on('message', (i) => parentPort.postMessage([i, simulate(...cases[i])]));
else if (import.meta.main) {
  const out = new URL('games.jsonl', import.meta.url), rows = []; let next = 0, done = 0;
  if (existsSync(out) && !process.argv.includes('--force')) throw new Error('games.jsonl exists');
  const give = (w) => (next < cases.length ? w.postMessage(next++) : w.terminate());
  for (let i = 0; i < Math.min(20, availableParallelism()); i++) { const w = new Worker(new URL(import.meta.url));
    w.on('error', (e) => { throw e; });
    w.on('message', ([k, row]) => { rows[k] = JSON.stringify(row); if (++done % 60 === 0 || done === cases.length) console.log(done, '/', cases.length); if (done === cases.length) writeFileSync(out, rows.join('\n') + '\n'); give(w); }); give(w); }
}
