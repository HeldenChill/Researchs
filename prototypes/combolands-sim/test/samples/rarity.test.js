import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('rarity (P3-e, CL-15): Kitchen counts Common buildings; Park makes adjacent Nature count as Common', () => {
  // Source: Kitchen "Every 4 weeks, +10 for each Common in range 4"; Park "Adjacent Nature counts as ... Common".
  // Expected-value reasoning: Kitchen at x=0 fires in the 5th playWeek (every 4: countdown 4..0). In range 4:
  // Church (Uncommon) no; Composter (Common) yes; Forest (natural, no rarity) beside Park becomes Common: yes;
  // Park (Common) yes. 3 x 10 = 30. Church and Composter score nothing in 5 weeks (Church needs Sacred: itself
  // excluded, so +0; Composter hears no removal).
  withRows();
  const s = fromAscii(['KCMFP'], { K: 'Kitchen', C: 'Church', M: 'Composter', F: 'Forest', P: 'Park' });
  let total = 0;
  for (let i = 0; i < 5; i++) total += playWeek(s, null).score;
  assert.equal(total, 30);
  reset();
});
