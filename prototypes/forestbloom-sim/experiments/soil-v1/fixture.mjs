// One board that uses every operation, with a printed trace. Run: node fixture.mjs
import { state, at, g, put, chain, deposit, convert, transfer, CROSS } from './lib.mjs';
import { runSeason } from '../../src/season.js';
import { formatChain } from '../../src/replay.js';
const s = state({ soilDelta: 0.25, snagRot: 1 });
at(s, 0, 4).p = 3;                                                    // rich corner, two cells from the chain head
chain(s, 3);                                                          // L0 (1,5) wakes L1 (2,5) wakes L2 (3,5)
put(s, g('Mover', [{ when: { every: 1 }, reach: CROSS, kind: 'cells', filter: { tags: ['Mark'] }, do: [transfer(2, 'in')] },
  { when: { every: 1 }, reach: CROSS, filter: { tags: ['L0'] }, do: [transfer(2, 'out')] }]), 1, 4);
put(s, g('Mark', []), 0, 4);
put(s, g('Elder', { when: { every: 1 }, reach: CROSS, filter: { tags: ['L0'] }, do: [deposit(1)] }, { lifespan: 3, legacy: 4 }), 1, 6);
put(s, g('Kiln', { when: { every: 1 }, reach: CROSS, filter: { tags: ['L0'] }, do: [convert(4)] }), 0, 5);
for (let i = 0; i < 6; i++) {
  if (i === 4) put(s, g('Heir', { when: { every: 1 }, reach: { range: 0 }, kind: 'cells', do: [convert(1)] }), 1, 6); // replants the dead Elder's cell
  const v = s.vitality; runSeason(s, null);
  console.log(`\nSeason ${i}: +${s.vitality - v}`); console.log(formatChain(s, i).join('\n'));
  for (const [n, x, y] of [['head', 1, 5], ['mover', 1, 4], ['source', 0, 4], ['elder', 1, 6]]) { const c = at(s, x, y); console.log(`  = ${n} ${x},${y} M0 ${c.m0} Mc ${c.mc} P ${c.p}${c.snag ? ' snag' : ''}`); }
}
console.log('\nLedger', JSON.stringify(s.stats.soil));
