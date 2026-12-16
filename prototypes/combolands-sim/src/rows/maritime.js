// Maritime (16 buildings) as data. Source: source/buildings-guide-all-guilds.txt, section Maritime.
// All 16 rows built with the CL-14 words. Shoreline is derived: an Ocean tile next to land (CL-14 P2-i).
const add = (value, extra = {}) => ({ word: 'add', value, ...extra });
const every = (n, extra = {}) => ({ kind: 'every', n, ...extra });
const range = (r, filter, extra = {}) => ({ reach: 'range', range: r, filter, pick: 'all', ...extra });
const row = (r) => ({ guild: 'Maritime', tier: 'standard', ...r });

export const maritimeRows = [
  row({ name: 'Fish Farm', tags: ['Fishing', 'Farm'], placedOn: ['ocean'], noDuplicateRange: 2,
    note: 'Every 3 weeks creates 1 Fish on an empty Ocean tile in range 2 (else an overwritable one, common rules).',
    rules: [{ when: every(3), select: { reach: 'range', range: 2, filter: { tileOrOverwritable: true, terrain: ['ocean'] }, pick: 1, preferEmpty: true }, do: [{ word: 'change', op: 'create', kind: 'Fish' }] }] }),
  row({ name: 'Kelp Field', tags: ['Nature'], placedOn: ['ocean'], takesMult: false,
    note: '1 Reroll when removed. Up to 3 per placement (draw, out of scope).',
    rules: [{ when: { kind: 'signal', event: 'removed', reach: 'self' }, do: [add(1, { to: 'rerolls' })] }] }),
  row({ name: 'Ocean Shrine', tags: ['Sacred', 'Ruins'], placedOn: ['ocean'], noDuplicateRange: 5,
    note: 'Every 5 weeks creates 5 Kelp Fields on random Ocean tiles in range 5, each on a different tile. Nature in range 5 counts as Sacred.',
    rules: [
      { when: every(5), select: { reach: 'range', range: 5, filter: { tileOrOverwritable: true, terrain: ['ocean'] }, pick: 5, preferEmpty: true }, do: [{ word: 'change', op: 'create', kind: 'Kelp Field' }] },
      { when: { kind: 'passive' }, select: { reach: 'range', range: 5, filter: { tags: ['Nature'] } }, do: [{ word: 'modify', what: 'tags', tags: ['Sacred'] }] },
    ] }),
  row({ name: 'Lighthouse', tags: ['Monument'], activatable: false, noDuplicateRange: 8,
    note: 'Cuts the weeks until Ships in range 8 trigger by 3 (never below 1).',
    rules: [{ when: { kind: 'passive' }, select: { reach: 'range', range: 8, filter: { tags: ['Ship'] } }, do: [{ word: 'modify', what: 'wait', by: -3 }] }] }),
  row({ name: 'Canal', tags: ['Engineering'], activatable: false, takesMult: false, layer: 'base', builtOver: true, terrainOverride: 'ocean',
    note: 'Counts as Ocean. Can be built over. Up to 5 per placement (draw, out of scope).', rules: [] }),
  row({ name: 'Fishing Boat', tags: ['Fishing', 'Ship'], placedOn: ['shore', 'ocean'], noDuplicateRange: 2,
    note: 'Every 4 weeks +20 per Nature in range 2.',
    rules: [{ when: every(4), select: range(2, { tags: ['Nature'] }), do: [add(20, { per: 'target' })] }] }),
  row({ name: 'Fish Trap', tags: ['Fishing'], placedOn: ['ocean'], noDuplicateRange: 5,
    note: 'When built, activates every Fishing in range 5 except other Fish Traps.',
    rules: [{ when: { kind: 'placed' }, select: range(5, { tags: ['Fishing'], notKind: ['Fish Trap'], canBeActivated: true }), do: [{ word: 'activate' }] }] }),
  row({ name: 'Fishing Hut', tags: ['Fishing'], activatable: false, placedOn: ['shore'], noDuplicateRange: 5,
    note: 'Adds the part of its own Mult above 1 to the Mult of Fishing in range 5, not other Fishing Huts.',
    rules: [{ when: { kind: 'passive' }, select: { reach: 'range', range: 5, filter: { tags: ['Fishing'], notKind: ['Fishing Hut'] } }, do: [{ word: 'boost', value: { read: 'ownMultAbove1' } }] }] }),
  row({ name: 'Trawler', tags: ['Fishing', 'Ship'], placedOn: ['ocean'], noDuplicateRange: 5,
    note: 'Every 5 weeks activates 1 random Fishing in range 5 except Trawlers. Only where all of range 2 is Ocean or Shoreline (Shoreline is Ocean, CL-14).',
    needs: [{ reach: 'range', r: 2, filter: { terrain: ['ocean'] }, min: 'all' }],
    rules: [{ when: every(5), select: { reach: 'range', range: 5, filter: { tags: ['Fishing'], notKind: ['Trawler'], canBeActivated: true }, pick: 1 }, do: [{ word: 'activate' }] }] }),
  row({ name: 'Seaweed Farm', tags: ['Farm', 'Fishing'], placedOn: ['shore'], noDuplicateRange: 2,
    note: 'Every 5 weeks +10 per empty Ocean tile in range 2.',
    rules: [{ when: every(5), select: range(2, { tileEmpty: true, terrain: ['ocean'] }), do: [add(10, { per: 'target' })] }] }),
  row({ name: 'Port', tags: ['Trader'], placedOn: ['shore'], noDuplicateRange: 5,
    note: 'Every 5 weeks +30 per Ship, Trader or Luxury in range 5. When built, a Plateau Blueprint with 2 uses (count only: +1 blueprint, CL-14 P2-e).',
    rules: [{ when: { kind: 'placed' }, do: [add(1, { to: 'blueprints' })] },
      { when: every(5), select: range(5, { tags: ['Ship', 'Trader', 'Luxury'] }), do: [add(30, { per: 'target' })] }] }),
  row({ name: 'Crane', tags: [], activatable: false, placedOn: ['shore', 'sand'], noDuplicateRange: 7,
    note: "When inside a Ship's range, that Ship's range gains a range-7 circle centred on the Crane.",
    rules: [{ when: { kind: 'passive' }, select: { reach: 'global', filter: { tags: ['Ship'] } }, do: [{ word: 'modify', what: 'reach', circle: 7 }] }] }),
  row({ name: 'Clipper', tags: ['Ship', 'Trader'], placedOn: ['ocean'], noDuplicateRange: 4,
    note: 'Every 5 weeks 1 gold per 3 Trader, Manufacturer or Luxury in range 4 (rounded down). Range leaves out its own tile (sim convention).',
    rules: [{ when: every(5), select: range(4, { tags: ['Trader', 'Manufacturer', 'Luxury'] }), do: [add(1, { to: 'gold', per: { each: 3 } })] }] }),
  row({ name: 'Quay', tags: [], activatable: false, placedOn: ['shore', 'ocean'],
    note: 'Other adjacent buildings count as Ship. Built orthogonally connected to a Port, Crane or Quay; one must be in town. Up to 3 per placement (draw, out of scope). The orth link implies one is in town.',
    needs: [{ reach: 'orth', filter: { kind: ['Port', 'Crane', 'Quay'] }, min: 1 }],
    rules: [{ when: { kind: 'passive' }, select: { reach: 'adjacent', filter: { building: true } }, do: [{ word: 'modify', what: 'tags', tags: ['Ship'] }] }] }),
  row({ name: 'Warehouse', tags: ['Provisioner'], noDuplicateRange: 3,
    note: 'Each time another building in range 3 scores, stores that score times its Mult (rounded), not from other Warehouses; when triggered releases it all as its own score and resets to 0. Release runs only when triggered (CL-16 P4-a).',
    rules: [
      { when: { kind: 'signal', event: 'added', range: 3, filter: { to: ['score'], building: true, notKind: ['Warehouse'] } }, do: [add({ read: 'event' }, { to: 'store' })] },
      { when: { kind: 'triggered' }, do: [add({ read: 'store' }), add({ read: 'store', times: -1 }, { to: 'store' })] },
    ] }),
  row({ name: 'Trading Post', tags: ['Trader'], noDuplicateRange: 5,
    note: 'Every 5 weeks +10 per differently named building in range 5, natural objects and itself included.',
    rules: [{ when: every(5), select: { reach: 'range', range: 5, pick: 'all' }, do: [add(10, { per: { count: 'kinds', includeSelf: true } })] }] }),
];

export const maritimeHeld = [];
