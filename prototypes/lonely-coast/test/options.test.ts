import { expect, test } from 'vitest';
import { parseOptions } from '../src/options.ts';

test('bad or missing seed falls back to 1', () => {
  for (const q of ['?seed=abc', '?seed=', '', '?seed=Infinity']) expect(parseOptions(q).seed).toBe(1);
});

test('reads seed and position', () => {
  expect(parseOptions('?seed=42&x=-3000000')).toEqual({ seed: 42, x: -3000000 });
});

test('ignores a bad position', () => {
  expect(parseOptions('?seed=2&x=here&yaw=1.5')).toEqual({ seed: 2, yaw: 1.5 });
});
