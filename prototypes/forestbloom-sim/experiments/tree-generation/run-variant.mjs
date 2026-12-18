// ENGINE=tg3 node run-variant.mjs > results/variant-tg3.json  (also ENGINE=src, tg5). Original 11 and original + G1-G5.
import { ORIGINAL, GROUPS, evaluate, ENGINE } from './roster.mjs';
const seeds = { seeds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] };
const res = {};
for (const [label, pool] of [['original 11', ORIGINAL()], ['+G1-G5', [...ORIGINAL(), ...Object.values(GROUPS)]]]) {
  const ev = evaluate(pool, seeds);
  const tot = Object.values(ev.gain).reduce((a, b) => a + b, 0);
  res[label] = { perBot: ev.perBot, peak: ev.peak, effective: ev.effective, top: ev.top, topShare: ev.topShare, capHits: ev.capHits,
    share: Object.fromEntries(Object.entries(ev.gain).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, +(v / tot).toFixed(3)])) };
}
console.log(JSON.stringify({ engine: ENGINE, res }, null, 1));
