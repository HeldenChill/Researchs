// Of the plantings the sandbox counts as answered, how many change anything? Asked after the stages were played, so no rule hangs on it.
//   node probe-answers.mjs   today and the finalists of stage 3, farmer and network, seeds 101 to 120
// "Changes something": points, a birth, years of life, soil or a dead tree differ after the planting's chain.
import os from 'node:os';
import { readFileSync } from 'node:fs';
import { makePacer } from '../dead-paths/pass-1/pacer.mjs';
import { playJob } from './balance.mjs';
import { finalists, sandboxGame, setKey } from './sandbox.mjs';

const rows = readFileSync(new URL('./evidence/sandbox.jsonl', import.meta.url), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const board = (s) => [s.vitality, s.born.length, s.trees.reduce((a, t) => a + (t.worn ?? 0), 0),
  [...s.cells.values()].reduce((a, c) => a + c.soil, 0), [...s.cells.values()].filter((c) => c.snag).length];
// A second watch behind the sandbox's own: the board as it is before each run.
function make(job) {
  const s = sandboxGame(job), { get, set } = Object.getOwnPropertyDescriptor(s, 'answered');
  s.states = [];
  Object.defineProperty(s, 'answered', { configurable: true, enumerable: true, get, set: (v) => { set(v); s.states.push(JSON.stringify(board(s))); } });
  return s;
}

os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
const pacer = makePacer();
console.log('| set | bot | plantings answered | of the answered, change something |\n|---|---|---|---|');
for (const swaps of [[], ...finalists(rows)]) for (const bot of ['farmer', 'network']) {
  let plantings = 0, answered = 0, changed = 0;
  for (let seed = 101; seed <= 120; seed++) {
    let placed = 0;
    await playJob({ set: 'groups', bot, seed, swaps }, pacer, (s) => {
      s.marks.forEach((from, i) => {
        if (!s.chainLog.slice(from, s.marks[i + 1] ?? s.chainLog.length).some((e) => e.origin === 'player')) return;
        answered++;
        if (s.states[i] !== s.states[i + 1]) changed++;
      });
      s.marks.length = 0;
      s.states.length = 0;
      placed = s.stats.placements;
    }, make);
    plantings += placed;
  }
  console.log(`| ${setKey(swaps) || 'today'} | ${bot} | ${Math.round(100 * answered / plantings)}% | ${Math.round(100 * changed / answered)}% |`);
}
await pacer.finish();
console.log('CPU', JSON.stringify(pacer.report()));
