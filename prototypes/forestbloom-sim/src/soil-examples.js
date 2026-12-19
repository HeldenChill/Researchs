// Minimal example trees for Soil Language v1. Test instruments, not a roster: each carries one idea.
const CROSS = { range: 1, shape: 'cross' };
const base = { tags: ['soil'], lifespan: 8, breedAge: 4, breedCooldown: 3, legacy: 4 };
export const EXAMPLES = [
  { name: 'Ex Deposit', ...base, rules: [{ when: { every: 2 }, reach: CROSS, kind: 'cells', do: [{ verb: 'add', amount: 2, to: 'potential' }] }] },
  { name: 'Ex Transfer', ...base, rules: [{ when: { every: 1 }, reach: CROSS, kind: 'cells', do: [{ verb: 'transfer', amount: 1, dir: 'in' }] }] },
  { name: 'Ex Convert', ...base, rules: [{ when: { every: 1 }, reach: { parts: [{ range: 0 }, CROSS] }, kind: 'cells', do: [{ verb: 'convert', amount: 1 }] }] },
];
