// The eight candidate trees of the tree sandbox. Pure data, so the explainer page can draw them too.
// The sentences are the design's table. Numbers are first values, taken from the nearest tree.
import { groupOf } from '../../src/groups.js';

const age = (times) => ({ read: 'target age', times }), dead = { tags: ['deadwood'] }, around = { range: 1 }, planting = { on: 'neighbor planted' };
const breeds = (when) => ({ when, reach: around, pick: 1, by: 'oldest', do: [{ verb: 'change', op: 'create child' }] });
const tree = (name, lifespan, breedAge, rule) => [name, { name, lifespan, breedAge, breedCooldown: 3, rules: [rule], tags: [groupOf(rule)] }];

export const NEW_TREES = Object.fromEntries([
  tree('Maple on planting', 10, 5, { when: planting, reach: around, pick: 'per group', do: [{ verb: 'add', amount: 30 }] }),
  tree('Planting breeder', 8, 4, breeds(planting)),
  tree('Planting waker', 8, 4, { when: planting, reach: around, do: [{ verb: 'activate' }] }),
  tree('Fern', 8, 4, breeds({ on: 'death' })),
  tree('Mushroom', 12, 6, { when: { every: 1 }, reach: around, filter: dead, do: [{ verb: 'add', amount: 10 }] }),
  tree('Coffin Tree', 12, 6, { when: { on: 'death' }, reach: around, filter: dead, do: [{ verb: 'add', amount: age(10) }] }),
  tree('Mangrove', 8, 4, { when: { on: 'death' }, reach: around, do: [{ verb: 'add', amount: 1, to: 'soil' }] }),
  tree('Century Tree', 12, 6, { when: { every: 1, mature: 11 }, reach: { range: 0 }, do: [{ verb: 'add', amount: age(30) }] }),
]);
