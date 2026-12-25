// Linden before 2026-12-26: every 2 years a child with its oldest neighbour, whatever their age. No tree of the group set does this any more.
// The engine still can (the older sets use it), so its tests keep this tree.
import { GROUP_PRESETS, REACTION_PRESETS } from '../../src/presets.js';

const linden = (set) => set.find((g) => g.name === 'Linden');
export const oldLinden = () => structuredClone({ ...linden(GROUP_PRESETS), breedCooldown: 3, rules: linden(REACTION_PRESETS).rules });
