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
