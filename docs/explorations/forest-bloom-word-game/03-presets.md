# 03. Preset trees

Plan Task 3. The six approved trees (FBG-8) written only in the 14 approved words (FBG-9), in the slot schema of 02 section 4. This block form is what the phase 2 simulator will read.

```js
const PRESETS = [
  { name: 'Oak', tags: ['broadleaf'], lifespan: 12,
    rules: [{ when: { every: 2 }, reach: { range: 1 }, filter: { tags: ['broadleaf'] },
              do: [{ verb: 'add', amount: 10 }] }] },
  { name: 'Birch', tags: ['broadleaf'], lifespan: 4,
    rules: [{ when: { always: true }, reach: { range: 1 },
              do: [{ verb: 'boost', amount: 0.5 }] }] },
  { name: 'Aspen', tags: ['broadleaf'], lifespan: 8,
    rules: [{ when: { every: 3 }, reach: { roots: true },
              do: [{ verb: 'activate' }] }] },
  { name: 'Linden', tags: ['broadleaf', 'flowering'], lifespan: 8,
    rules: [{ when: { every: 2 }, reach: { range: 2 }, filter: { tags: ['flowering'] }, pick: 1,
              do: [{ verb: 'change', op: 'create child' }] }] },
  { name: 'Rowan', tags: ['flowering'], lifespan: 10,
    rules: [{ when: { every: 1 }, reach: { range: 1 }, filter: { tags: ['deadwood'] },
              do: [{ verb: 'change', op: 'remove' }, { verb: 'add', amount: 20 }] }] },
  { name: 'Willow', tags: ['broadleaf'], lifespan: 6,
    rules: [{ when: { always: true }, reach: { range: 1 },
              do: [{ verb: 'modify', what: 'timer', by: -1 }] }] },
  // Word expansion 1 (06, FBG-12)
  { name: 'Strangler Fig', tags: ['broadleaf'], lifespan: 10,
    rules: [{ when: { every: 2 }, reach: { range: 1 }, filter: { tags: ['broadleaf'] }, pick: 1,
              do: [{ verb: 'change', op: 'remove' }, { verb: 'add', amount: { read: 'target age', times: 10 } }] }] },
  { name: 'Yew', tags: ['conifer'], lifespan: 12,
    rules: [{ when: { every: 1, mature: 4 }, reach: { range: 2 },
              do: [{ verb: 'add', amount: 15 }] }] },
  { name: 'Alder', tags: ['broadleaf'], lifespan: 8,
    rules: [{ when: { every: 2 }, reach: { range: 1 },
              do: [{ verb: 'add', amount: 1, to: 'soil' }] }] },
];
```

Tag choices: Rowan is flowering only, so Oak does not feed on it; Linden is the only tree with both tags, so it is the bridge between Oak's broadleaf web and the flowering web. Yew is the only conifer, so blight from a broadleaf kill cannot cross it.

## Words used

| Preset | Words (FBW ids) |
|---|---|
| Oak | 1 add, 6 every, 8 range, 10 tags |
| Birch | 2 boost, 7 always, 8 range |
| Aspen | 4 activate, 6 every, 9 roots |
| Linden | 3 change, 6 every, 8 range, 10 tags, 11 pick, 12 create child |
| Rowan | 1 add, 3 change, 6 every, 8 range, 10 tags, 13 remove |
| Willow | 5 modify, 7 always, 8 range, 14 timer |
| Strangler Fig | 1 add, 3 change, 6 every, 8 range, 10 tags, 11 pick, 13 remove, 15 target age |
| Yew | 1 add, 6 every, 8 range, 16 mature |
| Alder | 1 add, 6 every, 8 range, 17 to soil |

All 17 words are used; no word outside FBW-1 to FBW-17. Fig is broadleaf, so a young Fig killed by another Fig spreads broadleaf blight. Fig's `target age` is read from the victim as it is removed.
