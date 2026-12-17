import test from 'node:test';
import assert from 'node:assert/strict';
import { makeState, placeTree } from '../src/board.js';
import { runSeason } from '../src/season.js';
import { presetByName } from '../src/presets.js';
import { CONFIG } from '../src/config.js';
import { formatChain } from '../src/replay.js';

test('replay lines', () => {
  const s = makeState(1, { ...CONFIG, chainMode: 'waves' });
  placeTree(s, presetByName('Strangler Fig'), 1, 1, { countdown: [1] });
  placeTree(s, presetByName('Strangler Fig'), 3, 1, { countdown: [1] });
  placeTree(s, presetByName('Oak'), 2, 1, { age: 3, countdown: [9] });
  runSeason(s, null);
  const lines = formatChain(s, 0);
  assert.equal(lines.filter((l) => l.startsWith('  x ')).length, 1);
  assert.ok(lines.some((l) => l.includes('+30')), lines.join('\n'));
  assert.ok(lines[0].startsWith('w1 Strangler Fig#'));
});
