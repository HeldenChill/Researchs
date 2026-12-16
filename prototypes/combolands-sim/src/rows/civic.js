// Civic (17 buildings: 13 names plus Temple Wing as 4 rows) as data. Source: source/buildings-guide-all-guilds.txt, section Civic.
// All rows built with the CL-15 words. House stages Hut to Estate are game-created (created.js).
const add = (value, extra = {}) => ({ word: 'add', value, ...extra });
const every = (n, extra = {}) => ({ kind: 'every', n, ...extra });
const range = (r, filter, extra = {}) => ({ reach: 'range', range: r, filter, pick: 'all', ...extra });
const row = (r) => ({ guild: 'Civic', tier: 'standard', ...r });
// House stage step (CL-15 P3-a, P3-b): end of every week, only if a building with one of the tags covers this tile
// (in its range or adjacent); an activation skips the check. Gains the points and turns into the next stage.
export const houseStep = (tags, points, next) => ({ when: every(1), if: { reach: 'coveredBy', filter: { tags } },
  do: [add(points), { word: 'change', op: 'transform', kind: next, select: { reach: 'self' } }] });

// The temple square, from its North-West corner: a tile matches when all 4 wings stand in place around it.
const WINGS = ['North-West', 'North-East', 'South-West', 'South-East'];
const TEMPLE = [{ dx: 0, dy: 0, kind: 'Temple North-West Wing' }, { dx: 1, dy: 0, kind: 'Temple North-East Wing' },
  { dx: 0, dy: 1, kind: 'Temple South-West Wing' }, { dx: 1, dy: 1, kind: 'Temple South-East Wing' }];

export const civicRows = [
  row({ name: 'Park', tags: ['Nature', 'Residence'],
    note: 'Adjacent Nature counts as both Residence and Common. Common is a rarity (CL-15 P3-e): modify tags can add it.',
    rules: [{ when: { kind: 'passive' }, select: { reach: 'adjacent', filter: { tags: ['Nature'] } }, do: [{ word: 'modify', what: 'tags', tags: ['Residence', 'Common'] }] }] }),
  row({ name: 'Church', tags: ['Sacred', 'Monument', 'Healing'], noDuplicateRange: 5,
    note: 'Every 4 weeks +30 per Sacred in range 5.',
    rules: [{ when: every(4), select: range(5, { tags: ['Sacred'] }), do: [add(30, { per: 'target' })] }] }),
  row({ name: 'Graveyard', tags: ['Ruins', 'Sacred'], cap: 3,
    note: 'Each time an adjacent building is removed, 1 random Blueprint of the same rarity (count only; the free-slot condition is out of scope). Up to 3 times per week.',
    rules: [{ when: { kind: 'signal', event: 'removed', reach: 'adjacent', filter: { building: true } }, do: [add(1, { to: 'blueprints' })] }] }),
  row({ name: 'Inn', tags: ['Entertainment', 'Residence'], noDuplicateRange: 4,
    needs: [{ reach: 'adjacent', filter: { tags: ['Residence', 'Training'] }, min: 1 }],
    note: 'When built, the next draw offers only Rare and Masterwork buildings: a draw rule, out of scope (CL-11). Only adjacent to a Residence or Training.',
    rules: [] }),
  row({ name: 'Plot', tags: ['Residence', 'House'], tier: 'latest',
    note: 'End of week: if in range of or adjacent to an Irrigator, +80 and turns into a Hut; triggered by another building, it changes without the condition.',
    rules: [houseStep(['Irrigator'], 80, 'Hut')] }),
  row({ name: 'Tax Collector', tags: [], noDuplicateRange: 2,
    note: 'Every 5 weeks turns 1 random House (other than a Plot) in range 2 back into a Plot.',
    rules: [{ when: every(5), select: { reach: 'range', range: 2, filter: { tags: ['House'], notKind: ['Plot'] }, pick: 1 }, do: [{ word: 'change', op: 'transform', kind: 'Plot' }] }] }),
  row({ name: 'Fountain', tags: ['Irrigator'], noDuplicateRange: 2,
    note: 'Each time an adjacent building causes a change, 10% chance of 1 gold. Adjacent Crops grow in 1 week. Its range as an Irrigator is 2 (row key range, CL-15 P3-b).',
    range: 2,
    rules: [{ when: { kind: 'signal', event: 'changed', reach: 'adjacent', cause: 'source', filter: { op: ['create', 'remove', 'transform'] } }, do: [add(1, { to: 'gold', chance: 0.1 })] },
      { when: { kind: 'passive' }, select: { reach: 'adjacent', filter: { tags: ['Crop'] } }, do: [{ word: 'modify', what: 'wait', by: -2 }] }] }),
  row({ name: 'Obelisk', tags: ['Monument'],
    note: '+0.5 Mult to adjacent buildings; built on top of another Obelisk, adjacent buildings get another +0.5 (stacksOnSelf, boost per level: 0.5 x (1 + level), CL-15 P3-g).',
    stacksOnSelf: true,
    rules: [{ when: { kind: 'passive' }, select: { reach: 'adjacent', filter: { building: true } }, do: [{ word: 'boost', value: 0.5, per: 'level' }] }] }),
  ...WINGS.map((w) => row({ name: `Temple ${w} Wing`, tags: ['Monument', 'Sacred'], unremovable: true,
    note: 'All 4 wings adjacent in the right positions (a 2x2 square) give a special Legendary heirloom (counter heirlooms). Built wings cannot be removed (CL-15 P3-j).',
    rules: [{ when: { kind: 'placed' }, select: { reach: 'global', filter: { pattern: TEMPLE }, pick: 'all' }, do: [add(1, { to: 'heirlooms', per: 'target' })] }] })),
  row({ name: 'Kitchen', tags: ['Provisioner'], noDuplicateRange: 4,
    note: 'Every 4 weeks +10 per Common in range 4 (Common is a rarity; tag filters match rarity, CL-15 P3-e).',
    rules: [{ when: every(4), select: range(4, { tags: ['Common'] }), do: [add(10, { per: 'target' })] }] }),
  row({ name: 'Town Hall', tags: ['Monument'], noDuplicateRange: 6,
    note: 'When built, +50 per connected Residence (connections are orthogonal).',
    rules: [{ when: { kind: 'placed' }, select: { reach: 'connected', filter: { tags: ['Residence'] }, pick: 'all' }, do: [add(50, { per: 'target' })] }] }),
  row({ name: 'Statue', tags: ['Monument', 'Sacred'], cap: 1,
    needs: [{ reach: 'adjacent', filter: { tags: ['Nature'] }, min: 1 }],
    note: 'When built, 1 vote for a random councillor. Only adjacent to Nature. Max once per week.',
    rules: [{ when: { kind: 'placed' }, do: [add(1, { to: 'votes' }), add(1, { to: 'councilVote', councillor: 'randomSeated' })] }] }),
  row({ name: 'Mason', tags: ['Engineering'], placedOn: ['ground', 'sand'], cap: 1,
    needs: [{ reach: 'adjacent', filter: { building: true, notTags: ['Nature'] }, min: 1 }],
    note: 'When built, 1 random Building Upgrade. Only adjacent to another building that is not Nature. Max once per week.',
    rules: [{ when: { kind: 'placed' }, do: [add(1, { to: 'upgrades' })] }] }),
  row({ name: 'Treasury', tags: ['Monument'], noDuplicateRange: 7,
    note: 'Each time another building in range 7 earns gold, triggers 1 random adjacent building, not the one that set it off nor other Treasuries.',
    rules: [{ when: { kind: 'signal', event: 'added', range: 7, filter: { to: ['gold'] } }, select: { reach: 'adjacent', filter: { canBeActivated: true, notKind: ['Treasury'] }, pick: 1, excludeEvent: true }, do: [{ word: 'activate' }] }] }),
];

export const civicHeld = [];
