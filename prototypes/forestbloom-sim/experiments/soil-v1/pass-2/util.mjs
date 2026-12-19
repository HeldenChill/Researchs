// Shared pieces for pass 2.
import { state, at, g, put, add, deposit, convert, transfer, wake, r2, med, table } from '../lib.mjs';
import { runSeason } from '../../../src/season.js';
import { cloneState } from '../../../src/agent.js';
import { readFileSync } from 'node:fs';
export { state, at, g, put, add, deposit, convert, transfer, wake, r2, med, table, runSeason, cloneState };
export const DELTAS = [0.25, 0.5, 0.75, 1, 1.25, 1.5], HS = [6, 8, 12, 16, 24], SQ = { range: 1 };
export const jsonl = (files) => files.flatMap((f) => readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)));
export const every = (tag, step, reach = SQ) => ({ when: { every: 1 }, reach, filter: { tags: [tag] }, do: [step].flat() });
// Plays every legal order of T cards, one per season, then runs on. leaf(seq, V at each HS, final state).
export function walk(s0, cards, place, T, leaf) {
  const last = Math.max(...HS);
  (function go(s, seq, marks) {
    if (seq.length === T) { while (s.season < last) { runSeason(s, null); if (HS.includes(s.season)) marks = { ...marks, [s.season]: s.vitality }; } leaf(seq, marks, s); return; }
    for (const c of cards) { const n = cloneState(s); if (!place(n, c)) continue; runSeason(n, null); go(n, [...seq, c], HS.includes(n.season) ? { ...marks, [n.season]: n.vitality } : marks); }
  })(s0, [], {});
}
