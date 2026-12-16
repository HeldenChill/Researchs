import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

const trigger = { name: 'Test Trigger', guild: null, tier: 'standard', tags: [], note: 'test only: when built, activates adjacent Plots.',
  rules: [{ when: { kind: 'placed' }, select: { reach: 'adjacent', filter: { kind: 'Plot' }, pick: 'all' }, do: [{ word: 'activate' }] }] };

test('rule if (P3-a, CL-15, now CL-19): a Plot with no Irrigator does not run; triggered, it changes anyway', () => {
  // Source: "If another building triggers it, it gains the points and moves to the next stage even without meeting the condition."
  // Expected-value reasoning: Plot at (0,0), no Irrigator anywhere. Its every-1 rule is due in week 2 (fromAscii
  // countdown 1,0). Weeks 1 and 2: the check fails, so the rule does not run at all: no log entry for the Plot,
  // still a Plot. Week 3: Test Trigger placed at (1,0) activates it: +80, now a Hut.
  withRows([trigger]);
  const s = fromAscii(['P...'], { P: 'Plot' });
  playWeek(s, { kind: 'Church', x: 3, y: 0 });
  playWeek(s, null);
  assert.equal(s.log.filter((e) => e.building === 'Plot').length, 0);
  assert.equal(pieceAt(s, 0, 0).kind, 'Plot');
  assert.equal(playWeek(s, { kind: 'Test Trigger', x: 1, y: 0 }).score, 80);
  assert.equal(pieceAt(s, 0, 0).kind, 'Hut');
  reset();
});
