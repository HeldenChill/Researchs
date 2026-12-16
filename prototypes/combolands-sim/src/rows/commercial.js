// Commercial (17 buildings) as data. Source: source/buildings-guide-all-guilds.txt, section Commercial.
// All rows built with the CL-15 words. Grown Crops are in created.js.
const add = (value, extra = {}) => ({ word: 'add', value, ...extra });
const every = (n, extra = {}) => ({ kind: 'every', n, ...extra });
const range = (r, filter, extra = {}) => ({ reach: 'range', range: r, filter, pick: 'all', ...extra });
const row = (r) => ({ guild: 'Commercial', tier: 'standard', ...r });
const grow = (kind, extraDo = []) => ({ when: every(3, { alsoOnPlaceWeek: false }), do: [...extraDo, { word: 'change', op: 'transform', kind: `${kind} (grown)`, select: { reach: 'self' } }] });
const stall = (name, r, tags, v) => row({ name, tags: ['Stall'], noDuplicateRange: r,
  note: `When built, +${v} per ${tags.join(', ')} in range ${r}.`,
  rules: [{ when: { kind: 'placed' }, select: range(r, { tags }), do: [add(v, { per: 'target' })] }] });

export const commercialRows = [
  stall("Botanist's Stall", 3, ['Nature', 'Resource'], 10),
  row({ name: 'Gold Pan', tags: ['Nature'],
    needs: [{ reach: 'adjacent', filter: { kind: 'Forest' }, min: 1 }],
    note: 'When built, 2 gold. Only adjacent to Forest.',
    rules: [{ when: { kind: 'placed' }, do: [add(2, { to: 'gold' })] }] }),
  row({ name: 'Marketplace', tags: ['Trader', 'Provisioner'], noDuplicateRange: 5,
    note: 'Every 5 weeks triggers all adjacent Stalls. When built, 1 random Stall Blueprint (count only).',
    rules: [
      { when: every(5), select: { reach: 'adjacent', filter: { tags: ['Stall'], canBeActivated: true }, pick: 'all' }, do: [{ word: 'activate' }] },
      { when: { kind: 'placed' }, do: [add(1, { to: 'blueprints' })] },
    ] }),
  stall('Deli Stall', 4, ['Husbandry', 'Fishing', 'Healing'], 20),
  stall("Grocer's Stall", 4, ['Farm', 'Crop', 'Residence'], 20),
  stall('Supplies Stall', 4, ['Manufacturer', 'Training', 'Engineering'], 20),
  row({ name: 'Vineyard', tags: ['Crop', 'Farm', 'Luxury'],
    note: 'Takes 3 weeks to grow. 1 gold when it grows. Up to 2 per placement (draw, out of scope).',
    rules: [grow('Vineyard', [add(1, { to: 'gold' })])] }),
  row({ name: 'Cotton Field', tags: ['Crop', 'Farm'],
    note: 'Takes 3 weeks to grow. When it grows, +0.2 Mult to every adjacent building.',
    rules: [grow('Cotton Field', [{ word: 'boost', value: 0.2, select: { reach: 'adjacent', filter: { building: true }, pick: 'all' } }])] }),
  row({ name: 'Apothecary', tags: ['Healing', 'Trader'], noDuplicateRange: 3,
    note: 'Every 4 weeks creates 1 Herbs on a random adjacent tile. Nature in range 3 counts as Healing and gives 1 gold when removed (read as: Apothecary hears the removal).',
    rules: [
      { when: every(4), select: { reach: 'adjacent', filter: { tileEmpty: true }, pick: 1 }, do: [{ word: 'change', op: 'create', kind: 'Herbs' }] },
      { when: { kind: 'passive' }, select: { reach: 'range', range: 3, filter: { tags: ['Nature'] } }, do: [{ word: 'modify', what: 'tags', tags: ['Healing'] }] },
      { when: { kind: 'signal', event: 'removed', range: 3, filter: { tags: ['Nature'] } }, do: [add(1, { to: 'gold' })] },
    ] }),
  row({ name: 'Lodging House', tags: ['Residence'], cap: 1,
    note: 'When built, 1 random Residence Blueprint from any unlocked guild (count only). Max once per week.',
    rules: [{ when: { kind: 'placed' }, do: [add(1, { to: 'blueprints' })] }] }),
  row({ name: 'Balloon Trader', tags: ['Trader'], placedOn: ['ground', 'sand'], noDuplicateRange: 4,
    note: 'Other buildings in range 4 count as Luxury.',
    rules: [{ when: { kind: 'passive' }, select: { reach: 'range', range: 4, filter: { building: true } }, do: [{ word: 'modify', what: 'tags', tags: ['Luxury'] }] }] }),
  row({ name: 'Brewery', tags: ['Entertainment', 'Manufacturer'], placedOn: ['ground', 'sand'], noDuplicateRange: 2,
    note: 'Each time a building changes in range 2, 50% chance to trigger 1 random adjacent building, not the one that set it off.',
    rules: [{ when: { kind: 'signal', event: 'changed', range: 2, filter: { op: ['create', 'remove', 'transform'] } }, select: { reach: 'adjacent', filter: { canBeActivated: true }, pick: 1, excludeEvent: true }, do: [{ word: 'activate', chance: 0.5 }] }] }),
  row({ name: 'Reliquary', tags: ['Monument'],
    needs: [{ reach: 'adjacent', filter: { kind: 'Rocks' }, min: 1 }],
    note: 'Every 3 weeks, points = total sell value of equipped heirlooms x 30. Only adjacent to Rocks. Heirloom sell value is the counter heirloomValue (CL-15 P3-m).',
    rules: [{ when: every(3), do: [add({ read: 'counter:heirloomValue', times: 30 })] }] }),
  row({ name: 'Jeweller', tags: ['Trader', 'Luxury'],
    note: 'Every 3 weeks removes 1 random adjacent building and raises the sell value of all equipped heirlooms by 1 (3 if it was Luxury).',
    rules: [{ when: every(3), select: { reach: 'adjacent', filter: { building: true }, pick: 1 },
      do: [{ word: 'change', op: 'remove' }, add(1, { to: 'heirloomValue', onlyIfPrevious: true }), add(2, { to: 'heirloomValue', if: { from: 'targets', filter: { tags: ['Luxury'] } } })] }] }),
  row({ name: 'Circus', tags: ['Entertainment', 'Training'], placedOn: ['ground', 'sand'], noDuplicateRange: 4,
    note: 'Each time a building in range 4 earns gold, +20 per Residence in range 4.',
    rules: [{ when: { kind: 'signal', event: 'added', range: 4, filter: { to: ['gold'] } }, select: range(4, { tags: ['Residence'] }), do: [add(20, { per: 'target' })] }] }),
  row({ name: 'Bank', tags: ['Luxury', 'Monument'], noDuplicateRange: 4,
    note: 'Each time a building in range 4 gains a Reroll or Remove, 1 gold.',
    rules: [{ when: { kind: 'signal', event: 'added', range: 4, filter: { to: ['rerolls', 'removes'] } }, do: [add(1, { to: 'gold' })] }] }),
  row({ name: 'Vault', tags: ['Luxury', 'Ruins'],
    needs: [{ reach: 'adjacent', filter: { building: true }, max: 0 }],
    note: 'Every 3 weeks, points = your gold x 10. Cannot be adjacent to any other building.',
    rules: [{ when: every(3), do: [add({ read: 'counter:gold', times: 10 })] }] }),
];

export const commercialHeld = [];
