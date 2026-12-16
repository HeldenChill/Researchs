const base = { tier: 'standard' };
export const toyRows = [
  { ...base, name: 'ToyScorer', tags: ['Toy'], rules: [{ when: { kind: 'every', n: 1 }, select: { reach: 'range', range: 2, filter: { kind: 'Rocks' } }, do: [{ word: 'add', value: 5, per: 'target' }] }] },
  { ...base, name: 'ToyPlain', tags: ['Toy', 'Engineering'], rules: [] },
  { ...base, name: 'ToyNoMult', tags: ['Toy'], takesMult: false, rules: [] },
  { ...base, name: 'ToyLamp', tags: ['Infra'], rules: [{ when: { kind: 'passive' }, select: { reach: 'adjacent' }, do: [{ word: 'modify', what: 'wait', by: -1 }] }] },
  { ...base, name: 'ToyBoost', tags: ['Infra'], rules: [{ when: { kind: 'passive' }, select: { reach: 'adjacent' }, do: [{ word: 'boost', value: 1 }] }] },
  { ...base, name: 'ToyRail', tags: ['Railway'], rules: [] },
  { ...base, name: 'ToyDup', tags: ['Toy'], noDuplicateRange: 2, rules: [] },
  { ...base, name: 'ToyPlaza', tags: ['Infra'], exemptsDuplicateRange: true, rules: [] },
  { ...base, name: 'ToySandOnly', tags: ['Toy'], placedOn: ['sand'], rules: [] },
  { ...base, name: 'ToyNeedsForest', tags: ['Toy'], needs: [{ reach: 'adjacent', filter: { kind: 'Forest' }, min: 1 }], rules: [] },
];

const add = (value, extra = {}) => ({ word: 'add', value, ...extra });
const every = (n, extra = {}) => ({ kind: 'every', n, ...extra });
const adj = (filter, extra = {}) => ({ reach: 'adjacent', filter, pick: 'all', ...extra });
export const weekToyRows = [
  { ...base, name: 'ToyOnPlace', tags: ['Toy'], rules: [{ when: { kind: 'placed' }, do: [add(7)] }] },
  { ...base, name: 'ToyDue1', tags: ['Toy'], rules: [{ when: every(1), do: [add(3)] }] },
  { ...base, name: 'ToyDueNoPlace', tags: ['Toy'], rules: [{ when: every(3, { alsoOnPlaceWeek: false }), do: [add(4)] }] },
  { name: 'ToyEarly', tier: 'earliest', tags: ['Toy'], rules: [{ when: every(1), do: [add(1)] }] },
  { name: 'ToyLate', tier: 'latest', tags: ['Toy'], rules: [{ when: every(1), do: [add(1)] }] },
  { ...base, name: 'ToyHub', tags: ['Toy'], rules: [{ when: every(1), select: adj({ canBeActivated: true }), do: [{ word: 'activate' }] }] },
  { ...base, name: 'ToyRelay', tags: ['Toy'], rules: [{ when: every(99, { alsoOnPlaceWeek: false }), select: adj({ kind: 'ToyLeaf' }), do: [{ word: 'activate' }] }] },
  { ...base, name: 'ToyLeaf', tags: ['Toy'], rules: [{ when: { kind: 'placed' }, do: [add(1)] }] },
  { name: 'ToyGrower', tier: 'latest', tags: ['Toy'], rules: [{ when: every(1), select: { reach: 'self' }, do: [add(10), { word: 'boost', value: 1 }] }] },
  { name: 'ToyActor', tier: 'earliest', tags: ['Toy'], rules: [{ when: every(1), select: adj({ canBeActivated: true }), do: [{ word: 'activate' }] }] },
  { ...base, name: 'ToyCap1', tags: ['Toy'], cap: 1, rules: [{ when: { kind: 'placed' }, do: [add(2)] }] },
  { ...base, name: 'ToyCap1Zero', tags: ['Toy'], cap: 1, rules: [{ when: { kind: 'placed' }, do: [add(0)] }] },
  { ...base, name: 'ToyCap1CountsZero', tags: ['Toy'], cap: 1, countsWhenZero: true, rules: [{ when: { kind: 'placed' }, do: [add(0)] }] },
  { ...base, name: 'ToyPing', tags: ['Toy'], rules: [{ when: every(1), select: adj({ kind: 'ToyPing' }), do: [add(1), { word: 'activate' }] }] },
  { ...base, name: 'ToyLoop', tags: ['Toy'], cap: 1e9, rules: [{ when: every(1), select: adj({ kind: 'ToyLoop' }), do: [add(1), { word: 'activate' }] }] },
  { ...base, name: 'ToyX', tags: ['Toy'], rules: [{ when: { kind: 'placed' }, do: [add(5)] }] },
  { ...base, name: 'ToyKiller', tags: ['Toy'], rules: [{ when: { kind: 'placed' }, select: adj({ kind: 'ToyX' }), do: [{ word: 'change', op: 'remove' }] }] },
  // Review fixes 2026-12-15
  { ...base, name: 'ToyZeroPing', tags: ['Toy'], rules: [{ when: every(1), select: adj({ kind: 'ToyZeroPing' }), do: [{ word: 'activate' }] }] },
  { ...base, name: 'ToyAura', tags: ['Infra'], rules: [{ when: { kind: 'passive' }, select: { reach: 'range', range: 1, filter: { kind: 'ToyPlain' } }, do: [{ word: 'boost', value: 1 }] }] },
  { ...base, name: 'ToyStretch', tags: ['Toy'], rules: [{ when: { kind: 'placed' }, select: adj({ kind: 'ToyAura' }), do: [{ word: 'modify', what: 'range', by: 1 }] }] },
  { ...base, name: 'ToyTwoRules', tags: ['Toy'], rules: [
    { when: every(1), select: adj({ kind: 'ToyPlain' }), do: [add(1, { per: 'target' })] },
    { when: every(1), select: adj({ kind: 'ToyPlain' }), do: [add(1, { per: 'target' })] },
  ] },
  { ...base, name: 'ToyRemoveBoost', tags: ['Toy'], rules: [{ when: { kind: 'placed' }, select: adj({ kind: 'ToyX' }),
    do: [{ word: 'change', op: 'remove' }, { word: 'boost', value: 1 }, add(5, { onlyIfPrevious: true })] }] },
];
