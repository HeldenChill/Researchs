import test from 'node:test';
import assert from 'node:assert/strict';
import { makeState, placeTree } from '../src/board.js';
import { CONFIG } from '../src/config.js';
import { REACTION_PRESETS } from '../src/presets.js';
import { startSeason } from '../src/economy.js';
import { BOTS } from '../src/bots.js';

const P = (n) => structuredClone(REACTION_PRESETS.find((p) => p.name === n));
const seeded = (n) => {
  const s = makeState(1, { ...CONFIG, chainMode: 'waves', presetSet: 'reaction', seasonMode: 'multi' });
  for (let i = 0; i < n; i++) s.store.push({ id: s.nextStoreId++, genome: P('Alder'), bornSeason: -1 });
  startSeason(s);
  return s;
};

test('farmer spends all seeds on extras', () => {
  const s = seeded(3); BOTS.farmer(s);
  // free, then extra 1 pays seed 1, extra 2 pays seeds 2 and 3; hand empty after 3 cards.
  assert.equal(s.placementsThisSeason, 3);
  assert.equal(s.store.length, 0);
});
test('saver plays free only outside the spend season', () => {
  const s = seeded(3); BOTS.saver(s); // season 0: 0 % 4 is not 3
  assert.equal(s.placementsThisSeason, 1);
  assert.equal(s.store.length, 3);
});
test('spreader goes far from the first tree', () => {
  const s = seeded(0); placeTree(s, P('Oak'), 0, 0); BOTS.spreader(s);
  // 11,0, 0,11 and 11,11 all sit at distance 11; tie rule lower y then lower x picks 11,0.
  assert.ok(s.cells.get('11,0').tree);
  assert.equal(s.trees.length, 2);
});
test('greedy never converts', () => {
  const s = seeded(3); BOTS.greedy(s);
  assert.equal(s.placementsThisSeason, 1);
  assert.equal(s.stats.converted, 0);
});
test('bots stop on full board', () => {
  for (const [name, bot] of Object.entries(BOTS)) {
    const s = seeded(3);
    for (const c of s.cells.values()) c.snag = { tags: ['deadwood'], blight: false };
    assert.doesNotThrow(() => bot(s), name);
    assert.equal(s.placementsThisSeason, 0, name);
  }
});

// scorer: tries every hand card on nearby cells and keeps the planting that scores most under cfg.scoring.
test('scorer plants beside Aspen under D', () => {
  const s = makeState(1, { ...CONFIG, chainMode: 'waves', presetSet: 'reaction', seasonMode: 'multi', scoring: 'd' });
  placeTree(s, P('Aspen'), 2, 2, { age: 4 }); placeTree(s, P('Oak'), 3, 2, { age: 4 }); placeTree(s, P('Birch'), 4, 2, { age: 4 });
  startSeason(s); s.hand = [P('Willow')];
  BOTS.scorer(s);
  const w = s.trees.find((t) => t.genome.name === 'Willow');
  assert.ok(w && Math.max(Math.abs(w.x - 2), Math.abs(w.y - 2)) <= 1, `Willow at ${w?.x},${w?.y}`);
  assert.ok(s.vitality > 0);
});
test('scorer spends no seeds when nothing scores', () => {
  const s = seeded(3);
  s.cfg = { ...s.cfg, scoring: 'd' };
  BOTS.scorer(s);
  assert.equal(s.store.length, 3);
});
