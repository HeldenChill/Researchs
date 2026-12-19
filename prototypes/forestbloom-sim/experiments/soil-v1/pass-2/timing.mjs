// Same card, same income, same charge: converter on the timer-fired head A or on B, woken one wave later. Run: node timing.mjs > results/timing.md
import { state, at, g, put, add, convert, deposit, wake, table, runSeason, SQ, every, r2, DELTAS } from './util.mjs';
import { formatChain } from '../../../src/replay.js';
function run(target, delta, extra = {}, n = 24) {
  const s = state({ boardSize: 6, soilDelta: delta, ...extra });
  put(s, g('A', { when: { every: 1 }, reach: SQ, filter: { tags: ['B'] }, do: [wake] }), 1, 2);
  put(s, g('B', { when: { on: 'activate' }, reach: SQ, filter: { tags: ['Z'] }, do: [add(10)] }), 2, 2); put(s, g('Z', []), 3, 2);
  put(s, g('K', every(target, [deposit(2), convert(2)])), target === 'A' ? 1 : 2, 1);
  for (let i = 0; i < n; i++) runSeason(s, null);
  return s;
}
const opt = process.argv[2] === 'captured' ? { soilChargeCaptured: true } : {};
console.log('## One converter making 0.5 Mult per season, 24 seasons, 240 V without it\n');
console.log(table(['δ', 'Converter on head A', 'Converter on B', 'Head A, charge limited to Mult the fire used', 'B, same limit'], DELTAS.map((d) => [d, ...[{}, { soilChargeCaptured: true }].flatMap((o) => ['A', 'B'].map((t) => r2(run(t, d, o).vitality)))])));
console.log('\n## Head A, δ 0.5, first two seasons\n\n```\n' + [0, 1].map((t) => formatChain(run('A', 0.5, {}, 2), t).join('\n')).join('\n') + '\n```');
