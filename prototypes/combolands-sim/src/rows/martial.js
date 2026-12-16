// Martial (15 buildings) as data. Source: source/buildings-guide-all-guilds.txt, section Martial.
// All rows built with the CL-16 words.
const add = (value, extra = {}) => ({ word: 'add', value, ...extra });
const every = (n, extra = {}) => ({ kind: 'every', n, ...extra });
const range = (r, filter, extra = {}) => ({ reach: 'range', range: r, filter, pick: 'all', ...extra });
const row = (r) => ({ guild: 'Martial', tier: 'standard', ...r });

export const martialRows = [
  row({ name: 'Barracks', tags: ['Training', 'Fortification', 'Residence'], placedOn: ['sand'], noDuplicateRange: 2,
    note: 'Every 3 weeks +20 per Rocks in range 2.',
    rules: [{ when: every(3), select: range(2, { kind: 'Rocks' }), do: [add(20, { per: 'target' })] }] }),
  row({ name: 'Training Ring', tags: ['Training'], placedOn: ['sand'], noDuplicateRange: 2,
    note: 'When built, +10 per empty Sand tile in range 2.',
    rules: [{ when: { kind: 'placed' }, select: range(2, { tileEmpty: true, terrain: ['sand'] }), do: [add(10, { per: 'target' })] }] }),
  row({ name: 'Sparring Dummy', tags: [], placedOn: ['sand'], noDuplicateRange: 3,
    note: 'When built, 1 Remove and triggers every Training in range 3.',
    rules: [{ when: { kind: 'placed' }, select: range(3, { tags: ['Training'], canBeActivated: true }), do: [add(1, { to: 'removes' }), { word: 'activate' }] }] }),
  row({ name: 'Banner', tags: [], placedOn: ['ground', 'sand'],
    note: 'Only when removed, +0.3 Mult to every adjacent building.',
    rules: [{ when: { kind: 'signal', event: 'removed', reach: 'self' }, select: { reach: 'adjacent', filter: { building: true }, pick: 'all' }, do: [{ word: 'boost', value: 0.3 }] }] }),
  row({ name: 'Archery Range', tags: ['Woodworking', 'Training'], placedOn: ['ground', 'sand'], noDuplicateRange: 3,
    note: 'Every 4 weeks +30 per Husbandry or Woodworking in range 3.',
    rules: [{ when: every(4), select: range(3, { tags: ['Husbandry', 'Woodworking'] }), do: [add(30, { per: 'target' })] }] }),
  row({ name: 'Effigy Pyre', tags: ['Entertainment'], placedOn: ['ground', 'sand'],
    note: 'After 5 weeks, removes itself and triggers every adjacent building.',
    rules: [{ when: every(5, { alsoOnPlaceWeek: false }), select: { reach: 'adjacent', filter: { canBeActivated: true }, pick: 'all' },
      do: [{ word: 'activate' }, { word: 'change', op: 'remove', select: { reach: 'self' } }] }] }),
  row({ name: 'Jousting Arena', tags: ['Entertainment', 'Training'], placedOn: ['ground', 'sand'], noDuplicateRange: 2,
    note: 'Each time an adjacent building is removed, 1 gold.',
    rules: [{ when: { kind: 'signal', event: 'removed', reach: 'adjacent', filter: { building: true } }, do: [add(1, { to: 'gold' })] }] }),
  row({ name: 'Arsenal', tags: ['Manufacturer'],
    needs: [{ reach: 'adjacent', filter: { tags: ['Fortification'] }, min: 1 }],
    note: 'Every 3 weeks, 1 Remove. Only adjacent to a Fortification.',
    rules: [{ when: every(3), do: [add(1, { to: 'removes' })] }] }),
  row({ name: 'Guard Tower', tags: ['Fortification'], noDuplicateRange: 4,
    note: 'Each time a building is removed in range 4, triggers 1 random adjacent building (not the one that set it off).',
    rules: [{ when: { kind: 'signal', event: 'removed', range: 4, filter: { building: true } }, select: { reach: 'adjacent', filter: { canBeActivated: true }, pick: 1, excludeSource: true, excludeEvent: true }, do: [{ word: 'activate' }] }] }),
  row({ name: 'Academy', tags: ['Healing', 'Residence'], noDuplicateRange: 4,
    note: 'Every 5 weeks +30 per Training or Healing in range 4.',
    rules: [{ when: every(5), select: range(4, { tags: ['Training', 'Healing'] }), do: [add(30, { per: 'target' })] }] }),
  row({ name: 'Galleon', tags: ['Ship'], placedOn: ['ocean'], noDuplicateRange: 4,
    note: 'Every 5 weeks +60 per Martial in range 4 (counts by guild).',
    rules: [{ when: every(5), select: range(4, { guild: 'Martial' }), do: [add(60, { per: 'target' })] }] }),
  row({ name: 'Fortress', tags: ['Fortification', 'Monument'], noDuplicateRange: 5,
    note: 'Each time a building is removed in range 5, +30 per Fortification or Ship in range 5.',
    rules: [{ when: { kind: 'signal', event: 'removed', range: 5, filter: { building: true } }, select: range(5, { tags: ['Fortification', 'Ship'] }), do: [add(30, { per: 'target' })] }] }),
  row({ name: 'Field Hospital', tags: ['Healing'], placedOn: ['ground', 'sand'], noDuplicateRange: 3,
    note: 'When it triggers (activated by another building), +0.2 Mult to every Healing and Training in range 3.',
    rules: [{ when: { kind: 'triggered' }, select: range(3, { tags: ['Healing', 'Training'] }), do: [{ word: 'boost', value: 0.2 }] }] }),
  row({ name: 'Ballista', tags: ['Engineering'], placedOn: ['ground', 'sand'],
    note: 'Every 3 weeks turns to a random direction and triggers the 1 tile it faces.',
    rules: [{ when: every(3), select: { reach: 'direction', direction: 'random', filter: { canBeActivated: true } }, do: [{ word: 'activate' }] }] }),
  row({ name: 'Stable', tags: ['Husbandry'], noDuplicateRange: 4,
    note: 'An adjacent building that has a range gains a range-4 circle centred on the Stable; not other adjacent Stables.',
    rules: [{ when: { kind: 'passive' }, select: { reach: 'adjacent', filter: { building: true, notKind: ['Stable'] } }, do: [{ word: 'modify', what: 'reach', circle: 4, anywhere: true }] }] }),
];

export const martialHeld = [];
