// Frontier (15 buildings) as data. Source: source/buildings-guide-all-guilds.txt, section Frontier.
// All rows built with the CL-16 words.
const add = (value, extra = {}) => ({ word: 'add', value, ...extra });
const every = (n, extra = {}) => ({ kind: 'every', n, ...extra });
const range = (r, filter, extra = {}) => ({ reach: 'range', range: r, filter, pick: 'all', ...extra });
const row = (r) => ({ guild: 'Frontier', tier: 'standard', ...r });
const witch = (when) => ({ when, select: range(3, { tags: ['Healing', 'Sacred'] }), do: [add(50, { per: 'target' })] });

export const frontierRows = [
  row({ name: 'Woodcutter', tags: ['Woodworking'], noDuplicateRange: 2,
    note: 'Every 3 weeks removes 1 Forest in range 2, +80.',
    rules: [{ when: every(3), select: { reach: 'range', range: 2, filter: { kind: 'Forest' }, pick: 1 }, do: [{ word: 'change', op: 'remove' }, add(80, { onlyIfPrevious: true })] }] }),
  row({ name: 'Hunting Lodge', tags: ['Nature', 'Husbandry'], noDuplicateRange: 2,
    note: 'Every 3 weeks +10 per Forest in range 2.',
    rules: [{ when: every(3), select: range(2, { kind: 'Forest' }), do: [add(10, { per: 'target' })] }] }),
  row({ name: 'Herbalist', tags: ['Healing', 'Training'], noDuplicateRange: 2,
    note: 'When built, +30 per Herbs in range 2; Herb Garden counts as Herbs.',
    rules: [{ when: { kind: 'placed' }, select: range(2, { kind: ['Herbs', 'Herb Garden'] }), do: [add(30, { per: 'target' })] }] }),
  row({ name: 'Herb Garden', tags: ['Farm', 'Healing'],
    note: 'When built, 1 Reroll and triggers every adjacent Healing except other Herb Gardens. Counts as Herbs (Herbalist names it).',
    rules: [{ when: { kind: 'placed' }, select: { reach: 'adjacent', filter: { tags: ['Healing'], notKind: ['Herb Garden'], canBeActivated: true }, pick: 'all' }, do: [add(1, { to: 'rerolls' }), { word: 'activate' }] }] }),
  row({ name: 'Forester', tags: ['Nature', 'Woodworking'], noDuplicateRange: 2,
    note: 'Every 3 weeks creates 1 Forest on a random empty tile in range 2.',
    rules: [{ when: every(3), select: { reach: 'range', range: 2, filter: { tileEmpty: true }, pick: 1 }, do: [{ word: 'change', op: 'create', kind: 'Forest' }] }] }),
  row({ name: 'Watch Tower', tags: ['Fortification', 'Woodworking'], noDuplicateRange: 5,
    note: 'When built, +10 per Nature in range 5. When removed, creates Forest on adjacent empty Ground (Plateau tiles missed: emptyLand gap).',
    rules: [
      { when: { kind: 'placed' }, select: range(5, { tags: ['Nature'] }), do: [add(10, { per: 'target' })] },
      { when: { kind: 'signal', event: 'removed', reach: 'self' }, select: { reach: 'adjacent', filter: { tileEmpty: true, terrain: ['ground'] }, pick: 'all' }, do: [{ word: 'change', op: 'create', kind: 'Forest' }] },
    ] }),
  row({ name: 'Stone Lantern', tags: ['Sacred'],
    note: 'Each time Nature is created adjacent to it, 1 Reroll.',
    rules: [{ when: { kind: 'signal', event: 'created', reach: 'adjacent', filter: { tags: ['Nature'] } }, do: [add(1, { to: 'rerolls' })] }] }),
  row({ name: 'Shaman', tags: ['Sacred', 'Residence'], placedOn: ['ground', 'sand'], noDuplicateRange: 4,
    note: 'Each time another building in range 4 gains a Reroll, +20 per Frontier in range 4 (by guild).',
    rules: [{ when: { kind: 'signal', event: 'added', range: 4, filter: { to: ['rerolls'] } }, select: range(4, { guild: 'Frontier' }), do: [add(20, { per: 'target' })] }] }),
  row({ name: 'Grove', tags: ['Nature'],
    needs: [{ reach: 'adjacent', filter: { kind: 'Forest' }, min: 1 }],
    note: 'Every 3 weeks, 1 Reroll. Only adjacent to Forest.',
    rules: [{ when: every(3), do: [add(1, { to: 'rerolls' })] }] }),
  row({ name: "Trapper's Lodge", tags: ['Husbandry'], placedOn: ['sand'],
    note: 'Other adjacent buildings count as Husbandry.',
    rules: [{ when: { kind: 'passive' }, select: { reach: 'adjacent', filter: { building: true } }, do: [{ word: 'modify', what: 'tags', tags: ['Husbandry'] }] }] }),
  row({ name: 'Tannery', tags: ['Manufacturer'], placedOn: ['ground', 'sand'], noDuplicateRange: 5,
    note: 'Every 4 weeks +30 per Husbandry in range 5.',
    rules: [{ when: every(4), select: range(5, { tags: ['Husbandry'] }), do: [add(30, { per: 'target' })] }] }),
  row({ name: "Witch's Hut", tags: ['Healing', 'Arcane'], noDuplicateRange: 3,
    note: 'Each time a building is created in range 3, and when it is built itself, +50 per Healing or Sacred in range 3.',
    rules: [witch({ kind: 'signal', event: 'created', range: 3, filter: { building: true } }), witch({ kind: 'placed' })] }),
  row({ name: 'Shrine', tags: ['Sacred', 'Monument'],
    needs: [{ reach: 'adjacent', filter: { tags: ['Nature'] }, min: 3 }],
    note: 'Every 3 weeks, points = Rerolls you have x 50. Only where 3 or more Nature are adjacent.',
    rules: [{ when: every(3), do: [add({ read: 'counter:rerolls', times: 50 })] }] }),
  row({ name: 'Campfire', tags: [], placedOn: ['ground', 'sand'],
    note: '+1 Mult to every adjacent building. Turns into Ash after 5 weeks (Ash turns back when triggered, created.js).',
    rules: [
      { when: { kind: 'passive' }, select: { reach: 'adjacent', filter: { building: true } }, do: [{ word: 'boost', value: 1 }] },
      { when: every(5, { alsoOnPlaceWeek: false }), do: [{ word: 'change', op: 'transform', kind: 'Ash', select: { reach: 'self' } }] },
    ] }),
  row({ name: 'Palisade', tags: ['Fortification'], placedOn: ['ground', 'sand'], connects: 'orth',
    note: 'Tiles enclosed by Palisade count as Frontier instead of their own guild (no diagonal connection). Up to 9 per placement (draw, out of scope).',
    rules: [{ when: { kind: 'passive' }, select: { reach: 'enclosed' }, do: [{ word: 'modify', what: 'guild', set: 'Frontier' }] }] }),
];

export const frontierHeld = [];
