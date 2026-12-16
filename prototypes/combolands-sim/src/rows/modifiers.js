// Modifiers with source text, guild 'Modifier'. Sources: source/guilds-guide.txt (Lv0 heirlooms), source/triggers-guide.txt
// (paints, Ingots, Fawkes Mask), source/council-guide.txt (vote heirlooms). No full list exists (09 section 3).
// Equipped heirlooms have no tile, like councillors.
const row = (r) => ({ guild: 'Modifier', tier: 'standard', tags: [], rules: [], cap: 1000, ...r });
const GUILDS = ['Agricultural', 'Civic', 'Commercial', 'Maritime', 'Industrial', 'Martial', 'Frontier'];

export const modifierRows = [
  ...GUILDS.map((g) => row({ name: `Tome (${g})`, note: `guilds-guide.txt: a constant +0.5 Mult on ${g} buildings (the draw condition is out of scope).`,
    rules: [{ when: { kind: 'passive' }, select: { reach: 'global', filter: { building: true, guild: g } }, do: [{ word: 'boost', value: 0.5 }] }] })),
  row({ name: 'Honeypot', note: 'guilds-guide.txt: Apiary range +1; Apiary +0.3 Mult per Flowers in range.',
    rules: [
      { when: { kind: 'passive' }, select: { reach: 'global', filter: { kind: 'Apiary' } }, do: [{ word: 'modify', what: 'range', by: 1 }] },
      { when: { kind: 'passive' }, select: { reach: 'global', filter: { kind: 'Apiary' } }, do: [{ word: 'boost', value: 0.3, per: { select: { from: 'target', reach: 'range', range: 'own', filter: { tags: ['Flowers'] } } } }] },
    ] }),
  row({ name: 'Harvest Basket', note: 'guilds-guide.txt: each Stall +0.5 Mult per other Stall adjacent to it.',
    rules: [{ when: { kind: 'passive' }, select: { reach: 'global', filter: { tags: ['Stall'] } }, do: [{ word: 'boost', value: 0.5, per: { select: { from: 'target', reach: 'adjacent', filter: { tags: ['Stall'] } } } }] }] }),
  row({ name: 'Lumber Axe', note: 'guilds-guide.txt: Woodcutter and Forester each take 1 more target.',
    rules: [{ when: { kind: 'passive' }, select: { reach: 'global', filter: { kind: ['Woodcutter', 'Forester'] } }, do: [{ word: 'modify', what: 'targets', by: 1 }] }] }),
  row({ name: 'Harpoon', note: 'guilds-guide.txt: +1 Mult to Martial buildings adjacent to Ocean.',
    rules: [{ when: { kind: 'passive' }, select: { reach: 'global', filter: { guild: 'Martial', neighbours: { terrain: ['ocean'] } } }, do: [{ word: 'boost', value: 1 }] }] }),
  row({ name: 'Ingots', note: 'triggers-guide.txt: -3 Mult to a building with paint applied.',
    rules: [{ when: { kind: 'passive' }, select: { reach: 'global', filter: { building: true, painted: true } }, do: [{ word: 'boost', value: -3 }] }] }),
  row({ name: 'Fawkes Mask', note: 'triggers-guide.txt: flips the signs of the 3 Rogues buildings (Bandit Camp, Hideout, Pirate Ship).',
    rules: [{ when: { kind: 'passive' }, select: { reach: 'global', filter: { kind: ['Bandit Camp', 'Hideout', 'Pirate Ship'] } }, do: [{ word: 'modify', what: 'sign' }] }] }),
  row({ name: 'Statuette', note: 'council-guide.txt: 20% when you build; if the building category is a Mult target of a seated councillor, a vote for that councillor.',
    rules: [{ when: { kind: 'signal', event: 'created', reach: 'global', cause: 'move', filter: { building: true } }, do: [{ word: 'add', value: 1, to: 'councilVote', councillor: 'matchingSeated', chance: 0.2 }] }] }),
  row({ name: 'Rainbow Paint', note: 'triggers-guide.txt: the painted building is Wild: matches every category (and guild). Applied with paintPiece (the consumable use itself is out of scope).', paint: 'rainbow' }),
  row({ name: 'Ghost Paint', note: 'triggers-guide.txt: changes the category the painted building searches for to any category on the map; its own category does not change. Applied with paintPiece and args from, to.', paint: 'ghost' }),
];

export const modifierHeld = [];
