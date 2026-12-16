// Stub until Task 4.
export const breed = (a, b, rng, cfg) => ({ ...structuredClone(a), lineage: { parents: [a.name, b.name], gen: 1 } });
