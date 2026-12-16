// Arcane (5 buildings) as data. Source: source/buildings-guide-all-guilds.txt, section Arcane and Rogues.
// CL-12 (owner, 2026-12-15) added the words batch 1 needed.
const every = (n, extra = {}) => ({ kind: 'every', n, ...extra });
const row = (r) => ({ guild: 'Arcane', tier: 'standard', ...r });

export const arcaneRows = [
  row({ name: "Nomad's Wagon", tags: ['Trader', 'Residence'], activatable: false, placedOn: ['ground', 'sand'],
    note: 'Every 3 weeks removes itself and creates a Nomad\'s Wagon on an adjacent tile.',
    rules: [{ when: every(3), do: [
      { word: 'change', op: 'create', kind: "Nomad's Wagon", select: { reach: 'adjacent', filter: { tileEmpty: true }, pick: 1 } },
      { word: 'change', op: 'remove', select: { reach: 'self' }, onlyIfPrevious: true }] }] }),
  row({ name: 'Faerie Ring', tags: ['Nature'], activatable: false,
    note: 'Every 7 weeks activates 1 random adjacent building.',
    rules: [{ when: every(7), select: { reach: 'adjacent', filter: { canBeActivated: true }, pick: 1 }, do: [{ word: 'activate' }] }] }),
  row({ name: "Wizard's Tower", tags: ['Monument'], cap: 1, noDuplicateRange: 4,
    needs: [{ reach: 'adjacent', filter: { building: true }, max: 0 }],
    note: 'When built, gain 1 random Potion. Cannot be built adjacent to any other building. Max once per week.',
    rules: [{ when: { kind: 'placed' }, do: [{ word: 'add', value: 1, to: 'potions' }] }] }),
  row({ name: 'Portal', tags: ['Monument'], activatable: false, connects: 'all',
    note: 'Tiles adjacent to a Portal count as adjacent to every Portal.',
    rules: [] }),
  row({ name: 'Enclave', tags: ['Monument'], cap: 1, placedOn: ['ground'],
    needs: [{ reach: 'adjacent', filter: { terrain: ['sand'] }, min: 1 }],
    note: 'When built, +0.2 Enchantment. Only on Ground next to a Sand tile. Max once per week.',
    rules: [{ when: { kind: 'placed' }, do: [{ word: 'add', value: 0.2, to: 'enchant' }] }] }),
];

// Batch 1 rows held at the gate were approved as CL-12 and moved into arcaneRows.
export const arcaneHeld = [];
