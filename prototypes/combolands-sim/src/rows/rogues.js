// Rogues (4 buildings) as data. Source: source/buildings-guide-all-guilds.txt, section Arcane and Rogues.
// CL-12 (owner, 2026-12-15) added the words batch 1 needed.
const every = (n, extra = {}) => ({ kind: 'every', n, ...extra });
const row = (r) => ({ guild: 'Rogues', tier: 'standard', ...r });

export const roguesRows = [
  row({ name: 'Bandit Camp', tags: [], placedOn: ['ground', 'sand'],
    note: 'Every 3 weeks activates 1 random adjacent building that can be activated, -150 per building activated.',
    rules: [{ when: every(3), select: { reach: 'adjacent', filter: { canBeActivated: true }, pick: 1 },
      do: [{ word: 'activate' }, { word: 'add', value: -150, per: 'target', onlyIfPrevious: true }] }] }),
  row({ name: 'Pirate Ship', tags: ['Ship'], placedOn: ['ocean'], noDuplicateRange: 5,
    note: 'Every 3 weeks creates 1 Treasure Chest on a land tile in range 5 (empty or overwritable), -100 only when it creates one.',
    rules: [{ when: every(3), select: { reach: 'range', range: 5, filter: { tileOrOverwritable: true, terrain: ['ground', 'sand'] }, pick: 1, preferEmpty: true },
      do: [{ word: 'change', op: 'create', kind: 'Treasure Chest' }, { word: 'add', value: -100, onlyIfPrevious: true }] }] }),
  row({ name: 'Treasure Chest', tags: [], placedOn: ['sand'],
    note: '5 gold when removed.',
    rules: [{ when: { kind: 'signal', event: 'removed', reach: 'self' }, do: [{ word: 'add', value: 5, to: 'gold' }] }] }),
  row({ name: 'Hideout', tags: [], placedOn: ['ground', 'sand'], noDuplicateRange: 2,
    note: 'Each time an adjacent building scores positive points, -100 and 1 gold.',
    rules: [{ when: { kind: 'signal', event: 'added', reach: 'adjacent', filter: { to: ['score'], amount: '>0' } }, do: [{ word: 'add', value: -100 }, { word: 'add', value: 1, to: 'gold' }] }] }),
];

// Batch 1 rows held at the gate were approved as CL-12 and moved into roguesRows.
export const roguesHeld = [];
