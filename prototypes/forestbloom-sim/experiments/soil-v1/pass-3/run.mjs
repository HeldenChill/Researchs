import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { writeFileSync } from 'node:fs';
import { simulate } from './supply.mjs';

export const mainArms = ['baseline', 'half', 'wide', 'both'];
export const extraArms = ['budget', 'convertOnly', 'moveOnly'];
export const deltas = [0.25, 0.5, 0.75];
export const groups = { farmer: 30, plan8: 12 };
export const cases = [];
export const followup = [];
for (const [bot, n] of Object.entries(groups)) for (const delta of deltas) {
  for (let seed = 1201; seed <= 1200 + n; seed++) {
    for (const arm of bot === 'farmer' ? mainArms.concat(extraArms) : mainArms) cases.push([seed, bot, delta, arm]);
    if (bot === 'plan8' && delta === 0.75) for (const arm of extraArms) followup.push([seed, bot, delta, arm]);
  }
}

const extra = isMainThread ? process.argv.includes('--followup') : workerData;
const queue = extra ? followup : cases;
if (!isMainThread) {
  parentPort.on('message', i => parentPort.postMessage([i, simulate(...queue[i])]));
} else if (import.meta.main) {
  const rows = [];
  let done = 0, next = 0;
  const assign = w => next < queue.length ? w.postMessage(next++) : w.terminate();
  for (let i = 0; i < Math.min(extra ? 8 : 12, availableParallelism()); i++) {
    const worker = new Worker(new URL(import.meta.url), { workerData: extra });
    worker.on('message', ([idx, row]) => {
      rows[idx] = JSON.stringify(row);
      done++;
      if (done % 60 === 0 || done === queue.length) console.log(done, '/', queue.length);
      if (done === queue.length) writeFileSync(new URL(extra ? 'followup.jsonl' : 'games.jsonl', import.meta.url), rows.join('\n') + '\n');
      assign(worker);
    });
    assign(worker);
  }
}
