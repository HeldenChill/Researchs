// Agricultural (16 buildings) as data. Source: source/buildings-guide-all-guilds.txt, section Agricultural.
// A Crop is placed as its not-yet-grown form (the row named like the building) and grows into '<name> (grown)'
// (created.js), as the source's "Fields before they grow" list says. All 16 rows built (Granary needed Cotton Field and Vineyard, batch 3).
const add = (value, extra = {}) => ({ word: 'add', value, ...extra });
const every = (n, extra = {}) => ({ kind: 'every', n, ...extra });
const range = (r, filter, extra = {}) => ({ reach: 'range', range: r, filter, pick: 'all', ...extra });
const row = (r) => ({ guild: 'Agricultural', tier: 'standard', ...r });
const grow = (kind, extraDo = []) => ({ when: every(3, { alsoOnPlaceWeek: false }), do: [...extraDo, { word: 'change', op: 'transform', kind: `${kind} (grown)`, select: { reach: 'self' } }] });

export const agriculturalRows = [
  row({ name: 'Apiary', tags: ['Nature', 'Husbandry'], placedOn: ['ground', 'sand'], noDuplicateRange: 3,
    note: 'Every 5 weeks +10 per Flowers in range 3; a grown Sunflower Field counts as Flowers.',
    rules: [{ when: every(5), select: range(3, { tags: ['Flowers'] }), do: [add(10, { per: 'target' })] }] }),
  row({ name: "Picker's Hut", tags: ['Residence'], activatable: false, noDuplicateRange: 2,
    note: 'When there are Berry Bushes in range 2, +20 per Berry Bush; they turn into Empty Bushes. Timing read as every week (source gives none).',
    rules: [{ when: every(1), select: range(2, { kind: 'Berry Bush' }), do: [add(20, { per: 'target' }), { word: 'change', op: 'transform', kind: 'Empty Bush' }] }] }),
  row({ name: 'Farmyard', tags: ['Husbandry', 'Farm'],
    note: 'When built, +30 per empty adjacent Ground tile (Plateau tiles included), and creates Manure on 1 random one of them. Sim gap: emptyLand excludes Plateau tiles (base layer).',
    rules: [{ when: { kind: 'placed' }, select: { reach: 'adjacent', filter: { tileEmpty: true, terrain: ['ground'] }, pick: 'all' },
      do: [add(30, { per: 'target' }), { word: 'change', op: 'create', kind: 'Manure', select: { reach: 'adjacent', filter: { tileEmpty: true, terrain: ['ground'] }, pick: 1 } }] }] }),
  row({ name: 'Wheat Field', tags: ['Crop', 'Farm'],
    note: 'Takes 3 weeks to grow. When it grows, 1 Reroll and 1 Remove.',
    rules: [grow('Wheat Field', [add(1, { to: 'rerolls' }), add(1, { to: 'removes' })])] }),
  row({ name: 'Ranch', tags: ['Husbandry', 'Entertainment'], noDuplicateRange: 2,
    note: 'Every 4 weeks +40 per Husbandry in range 2.',
    rules: [{ when: every(4), select: range(2, { tags: ['Husbandry'] }), do: [add(40, { per: 'target' })] }] }),
  row({ name: 'Scarecrow', tags: ['Arcane'], placedOn: ['ground', 'sand'], noDuplicateRange: 5,
    note: 'Every 5 weeks +30 per Farm in range 5.',
    rules: [{ when: every(5), select: range(5, { tags: ['Farm'] }), do: [add(30, { per: 'target' })] }] }),
  row({ name: 'Sunflower Field', tags: ['Crop', 'Farm', 'Flowers'], noDuplicateRange: 3,
    note: 'Takes 3 weeks to grow (1 with an adjacent Irrigator). +30 per other Crop in range 3 when it grows, every 3 weeks after, and when triggered. Counts as Flowers.',
    rules: [grow('Sunflower Field', [add(30, { per: 'target', select: range(3, { tags: ['Crop'] }) })])] }),
  row({ name: 'Composter', tags: [], tier: 'latest', placedOn: ['ground', 'sand'], noDuplicateRange: 3,
    note: 'Each time a building is removed in range 3, +0.1 Mult to every Farm in range 3. Adjacent Manure is removed at the end of the week (read as tier latest).',
    rules: [
      { when: { kind: 'signal', event: 'removed', range: 3 }, select: range(3, { tags: ['Farm'] }), do: [{ word: 'boost', value: 0.1 }] },
      { when: every(1), select: { reach: 'adjacent', filter: { kind: 'Manure' }, pick: 'all' }, do: [{ word: 'change', op: 'remove' }] },
    ] }),
  row({ name: 'Fruit Orchard', tags: ['Crop', 'Farm'],
    note: 'Takes 3 weeks to grow. +70 when it grows. +1 own Mult per adjacent Apiary (on the grown form, created.js).',
    rules: [grow('Fruit Orchard', [add(70)])] }),
  row({ name: 'Windmill', tags: ['Manufacturer'], noDuplicateRange: 4,
    note: 'Each time an adjacent Crop grows on its own, +40 per Residence or Training in range 4.',
    rules: [{ when: { kind: 'signal', event: 'changed', reach: 'adjacent', filter: { tags: ['Crop'], op: ['grow'] } }, select: range(4, { tags: ['Residence', 'Training'] }), do: [add(40, { per: 'target' })] }] }),
  row({ name: "Gardener's Cottage", tags: ['Residence'], placedOn: ['ground', 'sand'], noDuplicateRange: 3,
    note: 'Every 5 weeks copies 1 adjacent Nature onto an empty tile in range 3 its terrain allows (else an overwritable tile).',
    rules: [{ when: every(5), select: { reach: 'adjacent', filter: { tags: ['Nature'] }, pick: 1 },
      do: [{ word: 'change', op: 'create', kind: 'target', select: { reach: 'range', range: 3, filter: { tileOrOverwritable: true, terrain: ['ground', 'sand', 'ocean'] }, pick: 1, preferEmpty: true } }] }] }),
  row({ name: 'Harvester', tags: ['Woodworking'], placedOn: ['ground', 'sand'], noDuplicateRange: 2,
    note: 'Each time another building is created in range 2, activates 1 random adjacent building, not the one that set it off (the created one).',
    rules: [{ when: { kind: 'signal', event: 'created', range: 2 }, select: { reach: 'adjacent', filter: { canBeActivated: true }, pick: 1, excludeEvent: true }, do: [{ word: 'activate' }] }] }),
  row({ name: 'Reservoir', tags: ['Irrigator'], activatable: false,
    note: 'When built, gain an Irrigation Blueprint. Adjacent Crops grow in 1 week. Only if no Reservoir is in town.',
    needs: [{ reach: 'global', filter: { kind: 'Reservoir' }, max: 0 }],
    rules: [{ when: { kind: 'placed' }, do: [{ word: 'add', value: 1, to: 'blueprints' }] },
      { when: { kind: 'passive' }, select: { reach: 'adjacent', filter: { tags: ['Crop'] } }, do: [{ word: 'modify', what: 'wait', by: -2 }] }] }),
  row({ name: 'Irrigation', tags: ['Irrigator'], activatable: false, takesMult: false,
    note: 'Other adjacent buildings count as Farm. Adjacent Crops grow in 1 week. Built orthogonally connected to a Reservoir or Irrigation; a Reservoir must be in town. Up to 3 per placement (draw, out of scope).',
    needs: [{ reach: 'orth', filter: { kind: ['Reservoir', 'Irrigation'] }, min: 1 }, { reach: 'global', filter: { kind: 'Reservoir' }, min: 1 }],
    rules: [
      { when: { kind: 'passive' }, select: { reach: 'adjacent', filter: { building: true } }, do: [{ word: 'modify', what: 'tags', tags: ['Farm'] }] },
      { when: { kind: 'passive' }, select: { reach: 'adjacent', filter: { tags: ['Crop'] } }, do: [{ word: 'modify', what: 'wait', by: -2 }] },
    ] }),
  row({ name: 'Grain Silo', tags: ['Provisioner'], cap: 1,
    note: 'Every 5 weeks gain 1 Blueprint (1 use) of a random adjacent Farm. Max once per week. Which Blueprint is not modelled (count only, CL-14 P2-e).',
    rules: [{ when: { kind: 'every', n: 5 }, select: { reach: 'adjacent', filter: { tags: ['Farm'] }, pick: 1 }, do: [{ word: 'add', value: 1, to: 'blueprints', per: 'target' }] }] }),
  row({ name: 'Granary', tags: ['Provisioner'], noDuplicateRange: 3,
    note: 'When built, grown Wheat Field, Fruit Orchard, Sunflower Field, Cotton Field or Vineyard in range 3 go back to before they grew; their when-grown effects do not fire.',
    rules: ['Wheat Field', 'Fruit Orchard', 'Sunflower Field', 'Cotton Field', 'Vineyard'].map((k) => (
      { when: { kind: 'placed' }, select: range(3, { kind: `${k} (grown)` }), do: [{ word: 'change', op: 'transform', kind: k }] })) }),
];

export const agriculturalHeld = [];
