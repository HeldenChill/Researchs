import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

// CL-19: one `if` (a select that must find at least 1 target) replaces onlyIf (rule) and ifTarget (do step).
const gate = { name: 'Test Gate', guild: null, tier: 'standard', tags: [], note: 'test only: every week +10 if a Church is adjacent.',
  rules: [{ when: { kind: 'every', n: 1 }, if: { reach: 'adjacent', filter: { kind: 'Church' } }, do: [{ word: 'add', value: 10 }] }] };
const picky = { name: 'Test Picky', guild: null, tier: 'standard', tags: [], note: 'test only: every week +1 gold per pick, +5 more if a picked target is Luxury.',
  rules: [{ when: { kind: 'every', n: 1 }, select: { reach: 'adjacent', filter: { building: true }, pick: 1 },
    do: [{ word: 'add', value: 1, to: 'gold' }, { word: 'add', value: 5, to: 'gold', if: { from: 'targets', filter: { tags: ['Luxury'] } } }] }] };

test('if at rule level (CL-19): the rule does not run, and logs nothing, while the select finds nothing', () => {
  // Expected-value reasoning: Gate alone: its every-1 rule is due but no Church is adjacent, so no run and no
  // log entry. Week with a Church placed adjacent at (1,0): the Church is on the board when the Gate's rule is due,
  // so the Gate runs: +10 (Church itself scores 0 that week).
  withRows([gate]);
  const s = fromAscii(['G..'], { G: 'Test Gate' });
  playWeek(s, null); playWeek(s, null);
  assert.equal(s.log.filter((e) => e.building === 'Test Gate').length, 0);
  playWeek(s, { kind: 'Church', x: 1, y: 0 });
  assert.ok(s.log.some((e) => e.building === 'Test Gate' && e.raw === 10));
  reset();
});

test('if at step level (CL-19): from targets reads the targets the rule picked, no new pick', () => {
  // Expected-value reasoning: only neighbour is a Bank (Luxury): +1 then +5 = 6 gold per run. With a Church
  // (not Luxury) only +1. fromAscii counts down 1,0, so in two weeks the rule runs once: 6 and 1.
  withRows([picky]);
  const a = fromAscii(['TB'], { T: 'Test Picky', B: 'Bank' });
  playWeek(a, null); playWeek(a, null);
  const b = fromAscii(['TC'], { T: 'Test Picky', C: 'Church' });
  playWeek(b, null); playWeek(b, null);
  assert.equal(a.gold, 6);
  assert.equal(b.gold, 1);
  reset();
});
