// The 9 presets, copied verbatim from docs/explorations/forest-bloom-word-game/03-presets.md.
export const PRESETS = [
  { name: 'Oak', tags: ['broadleaf'], lifespan: 12, breedAge: 6, breedCooldown: 3,
    rules: [{ when: { every: 2 }, reach: { range: 1 }, filter: { tags: ['broadleaf'] },
              do: [{ verb: 'add', amount: 10 }] }] },
  { name: 'Birch', tags: ['broadleaf'], lifespan: 4, breedAge: 2, breedCooldown: 3,
    rules: [{ when: { always: true }, reach: { range: 1 },
              do: [{ verb: 'boost', amount: 0.5 }] }] },
  { name: 'Aspen', tags: ['broadleaf'], lifespan: 8, breedAge: 4, breedCooldown: 3,
    rules: [{ when: { every: 3 }, reach: { roots: true },
              do: [{ verb: 'activate' }] }] },
  { name: 'Linden', tags: ['broadleaf', 'flowering'], lifespan: 8, breedAge: 4, breedCooldown: 3,
    rules: [{ when: { every: 2 }, reach: { range: 1 }, pick: 1,
              do: [{ verb: 'change', op: 'create child' }] }] },
  { name: 'Rowan', tags: ['flowering'], lifespan: 10, breedAge: 5, breedCooldown: 3,
    rules: [{ when: { every: 1 }, reach: { range: 1 }, filter: { tags: ['deadwood'] },
              do: [{ verb: 'change', op: 'remove' }, { verb: 'add', amount: 20 }] }] },
  { name: 'Willow', tags: ['broadleaf'], lifespan: 6, breedAge: 3, breedCooldown: 3,
    rules: [{ when: { always: true }, reach: { range: 1 },
              do: [{ verb: 'modify', what: 'timer', by: -1 }] }] },
  // Word expansion 1 (06, FBG-12)
  { name: 'Strangler Fig', tags: ['broadleaf'], lifespan: 10, breedAge: 5, breedCooldown: 3,
    rules: [{ when: { every: 2 }, reach: { range: 1 }, filter: { tags: ['broadleaf'] }, pick: 1,
              do: [{ verb: 'change', op: 'remove' }, { verb: 'add', amount: { read: 'target age', times: 10 } }] }] },
  { name: 'Yew', tags: ['conifer'], lifespan: 12, breedAge: 6, breedCooldown: 3,
    rules: [{ when: { every: 1, mature: 4 }, reach: { range: 2 },
              do: [{ verb: 'add', amount: 15 }] }] },
  { name: 'Alder', tags: ['broadleaf'], lifespan: 8, breedAge: 4, breedCooldown: 3,
    rules: [{ when: { every: 2 }, reach: { range: 1 },
              do: [{ verb: 'add', amount: 1, to: 'soil' }] }] },
];

export const presetByName = (name) => structuredClone(PRESETS.find((p) => p.name === name));

// Breeding experiment 08, bank mode only: cashes in the seed counter (not an approved preset).
export const HAZEL = { name: 'Hazel', tags: ['broadleaf'], lifespan: 10, breedAge: 5, breedCooldown: 3,
  rules: [{ when: { every: 2 }, reach: { range: 1 }, do: [{ verb: 'add', amount: { read: 'seeds', times: 0.2 } }] }] };

// Reaction set (09, owner approved 2026-12-17): classic set with Aspen and Rowan reworked, plus Elder and Hawthorn.
const REWORK = {
  Aspen: { name: 'Aspen', tags: ['broadleaf'], lifespan: 8, breedAge: 4, breedCooldown: 3,
    rules: [{ when: { on: 'neighbor planted' }, reach: { roots: true }, do: [{ verb: 'activate' }] }] },
  Rowan: { name: 'Rowan', tags: ['flowering'], lifespan: 10, breedAge: 5, breedCooldown: 3,
    rules: [{ when: { on: 'death' }, reach: { range: 1 }, filter: { tags: ['deadwood'] },
              do: [{ verb: 'change', op: 'remove' }, { verb: 'add', amount: 20 }] }] },
};
export const REACTION_PRESETS = [
  ...PRESETS.map((p) => structuredClone(REWORK[p.name] ?? p)),
  { name: 'Elder', tags: ['flowering'], lifespan: 10, breedAge: 5, breedCooldown: 3,
    rules: [{ when: { on: 'remove' }, reach: { range: 1 }, do: [{ verb: 'activate' }] }] },
  { name: 'Hawthorn', tags: ['conifer'], lifespan: 10, breedAge: 5, breedCooldown: 3,
    rules: [{ when: { on: 'activate' }, reach: { range: 1 }, do: [{ verb: 'add', amount: 5 }] }] },
];
