import { BREED_REST, groupOf } from './groups.js';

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

// Group set (design 2026-12-25-forest-bloom-tree-groups, owner approved). Numbers are first values, to be tested.
// The group is never typed: it is read from the rule (L14). Old trees keep their life and breeding ages.
const add = (amount) => [{ verb: 'add', amount }];
const age = (times) => ({ read: 'target age', times });
const GROUP_RULES = {
  Oak: { when: { every: 2 }, reach: { range: 1 }, filter: { tags: ['pioneer'] }, do: add(20) },
  Hawthorn: { when: { on: 'activate' }, reach: { range: 1 }, filter: { tags: ['flowering'] }, do: add(20) },
  Yew: { when: { every: 1 }, reach: { range: 2, shape: 'cross' }, do: add(age(3)) },
  // Strangles since 2026-12-25 (it killed at once before): holds the oldest, each act takes two years of its life, the last two kill it.
  'Strangler Fig': { when: { every: 2 }, reach: { range: 1 }, filter: { tags: ['broadleaf', 'conifer'] }, pick: 1, by: 'oldest',
    do: [{ verb: 'add', amount: -2, to: 'lifespan' }, ...add(age(10))] },
  Maple: { when: { every: 2 }, reach: { range: 1 }, pick: 'per group', do: add(30) },
  Sequoia: { when: { every: 2 }, reach: { range: 0 }, do: add(age(10)) },
  Linden: { when: { always: true }, reach: { range: 1 }, do: [{ verb: 'change', op: 'create child' }] }, // a hub since 2026-12-26, bred with its oldest neighbour every 2 years before
  Cypress: { when: { on: 'birth' }, reach: { range: 1 }, do: add(age(3)) }, // heard a death until 2026-12-25
};
// Walnut stands in Willow's place since 2026-12-25 (design 2026-12-25-forest-bloom-poison-hurry).
// It wakes its neighbours, each pays a year after it acted (L16, src/waves.js).
export const WALNUT = { name: 'Walnut', tags: ['pioneer'], lifespan: 8, breedAge: 4, breedCooldown: 3,
  rules: [{ when: { every: 1 }, reach: { range: 1 }, do: [{ verb: 'activate' }, { verb: 'add', amount: -1, to: 'lifespan' }] }] };
export const GROUP_PRESETS = [
  ...REACTION_PRESETS.map((p) => (p.name === 'Willow' ? WALNUT : p)),
  { name: 'Maple', lifespan: 10, breedAge: 5, breedCooldown: 3 },
  { name: 'Sequoia', lifespan: 12, breedAge: 6, breedCooldown: 3 },
  { name: 'Cypress', lifespan: 12, breedAge: 6, breedCooldown: 3 },
].map((p) => {
  const rules = structuredClone(GROUP_RULES[p.name] ? [GROUP_RULES[p.name]] : p.rules);
  return { ...p, breedCooldown: BREED_REST, tags: [groupOf(rules[0])], rules };
});
