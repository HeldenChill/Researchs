// Small worker pool that appends each finished row, so a stopped run resumes where it was. finish() then writes rows in planned order.
import { Worker } from 'node:worker_threads';
import { appendFileSync, existsSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';
export function pool(url, data, n, out, { workers = 6, minutes = Infinity, flat = false } = {}) {
  const part = new URL(`${out}.part`, url), have = new Map(existsSync(part) ? readFileSync(part, 'utf8').split('\n').filter((l) => l.endsWith(']')).map((l) => JSON.parse(l)) : []), todo = Array.from({ length: n }, (_, i) => i).filter((i) => !have.has(i)), stop = Date.now() + minutes * 60000;
  let live = 0; const finish = () => { console.log(out, have.size, '/', n); if (have.size < n) return; writeFileSync(new URL(out, url), Array.from({ length: n }, (_, i) => have.get(i)).flatMap((r) => (flat ? r : [r])).map((r) => JSON.stringify(r)).join('\n') + '\n'); unlinkSync(part); };
  if (!todo.length) return finish();
  const give = (w) => { if (todo.length && Date.now() < stop) w.postMessage(todo.shift()); else w.terminate().then(() => { if (--live === 0) finish(); }); };
  for (let k = 0; k < Math.min(workers, todo.length); k++) { live++; const w = new Worker(url, { workerData: data, resourceLimits: { maxOldGenerationSizeMb: 1200, maxYoungGenerationSizeMb: 4 } }); w.on('error', (e) => { throw e; }); w.on('message', ([i, r]) => { have.set(i, r); appendFileSync(part, JSON.stringify([i, r]) + '\n'); give(w); }); give(w); }
}
