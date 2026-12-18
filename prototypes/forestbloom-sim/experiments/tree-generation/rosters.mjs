// Reference ecosystems (owner 2026-12-18: keep A, B, D, E as references). Rebuilt from names, ids as in priority.json.
import { ORIGINAL, GROUPS, liveByName, INERT } from './roster.mjs';

const live = (n) => liveByName(n).tree;
export const D_PICKS = ['C4310', 'C10280', 'C93', 'C10467', 'C9663'];
export const E_PICKS = ['C93', 'C4310', 'C10467', 'C4336', 'C15395', 'C7390', 'C14161', 'C3372', 'C5898', 'C1941', 'C2207'];

export const ROSTERS = {
  A: () => ORIGINAL(),
  B: () => [...ORIGINAL(), ...Object.values(GROUPS).map((t) => structuredClone(t))],
  D: () => [...ORIGINAL(), ...D_PICKS.map(live)],
  E: () => E_PICKS.map(live),
};
// Same roster, tree i replaced by an Inert of the same slot (size and order kept).
export const withoutIndex = (pool, i) => pool.map((t, j) => (j === i ? { ...INERT(), name: `InertLOO` } : t));
export const textOf = (t) => liveByName(t.name)?.text ?? t.name;
// Phase 4 search rosters kept for the decision study (Q3, owner 2026-12-18). Names as in results/phase4-search.json final.
const PRESET = Object.fromEntries(ORIGINAL().map((t) => [t.name, t]));
const byName = (n) => structuredClone(PRESET[n] ?? Object.values(GROUPS).find((g) => g.name === n) ?? live(n));
export const PHASE4 = {
  F2r2: ['C14161', 'S64', 'Yew', 'C16054', 'C12128', 'S129', 'S205', 'C9875', 'C2728', 'C1941', 'C15795'],
  F2r3: ['C15861', 'S80', 'Yew', 'C1941', 'S365', 'C9875', 'C12658', 'C15119', 'C8705', 'C10274', 'C12334'],
  F4r2: ['C15942', 'C13093', 'Elder', 'C4242', 'G1 Mourner', 'C16025', 'C264', 'Yew', 'G3 Harvester', 'C4310', 'C869'],
};
// Separate map so run-loo.mjs and run-phase4.mjs (which iterate ROSTERS) behave as before.
// A16 = A padded with 5 Inert trees: size control for B (16 trees).
export const STUDY = { ...ROSTERS, ...Object.fromEntries(Object.entries(PHASE4).map(([k, names]) => [k, () => names.map(byName)])),
  A16: () => [...ORIGINAL(), ...Array.from({ length: 5 }, (_, i) => ({ ...INERT(), name: `Inert${i + 1}` }))] };
