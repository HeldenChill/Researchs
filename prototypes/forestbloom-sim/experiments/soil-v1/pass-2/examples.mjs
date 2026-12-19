// Two replayable direct examples on one board: same budget, opposite winners. Run: node examples.mjs > results/spread-examples.txt
import { play } from './spread-direct.mjs';
import { formatChain } from '../../../src/replay.js';
const c = { delta: 0.75, terrain: 'flat', trees: 'all score', every: 1 };
for (const [title, H, budget] of [['Spreading wins: 8 Mc, 4 seasons', 4, 8], ['Stacking wins: 8 Mc, 24 seasons', 24, 8]]) {
  console.log(`\n# ${title}\n`);
  for (const a of [{ R: budget }, { R: budget / 2, B: budget / 2 }, { R: budget / 2, B: budget / 4, C: budget / 4 }]) console.log(JSON.stringify(a), 'V', play('chain', c, a).out[H]);
}
const { s } = play('chain', c, { R: 4, B: 4 });
console.log('\n# Trace, first 4 seasons, 4 Mc on R and 4 on B\n'); for (let t = 0; t < 4; t++) console.log(formatChain(s, t).join('\n'));
