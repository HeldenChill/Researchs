// Word registry (CL-9). CL-5 entries are the approved base; each later entry names the item that forced it,
// its approval ID and its one sample test in test/samples/.
const base = (kind, words) => words.map((word) => ({ word, kind, forcedBy: 'CL-5', approval: 'CL-5', sample: null }));

export const WORD_REGISTRY = [
  ...base('word', ['add', 'boost', 'change', 'activate', 'modify']),
  ...base('when', ['placed', 'every', 'signal', 'passive']),
  ...base('reach', ['adjacent', 'orth', 'range', 'self', 'here', 'direction', 'enclosed', 'event', 'global']),
  ...base('filter', ['tags', 'notTags', 'building', 'kind', 'tileEmpty', 'tileOrOverwritable', 'terrain', 'neighbours', 'canBeActivated', 'guild']),
  // CL-12 (batch 1, Arcane and Rogues): approved by the owner 2026-12-15 as recommended.
  { word: 'needs bound', kind: 'parameter', forcedBy: "Wizard's Tower, Trawler", approval: 'CL-21', sample: 'needs-range.test.js' },
  { word: 'connects', kind: 'rowKey', forcedBy: 'Portal', approval: 'CL-12', sample: 'connects.test.js' },
  { word: 'terrain (alone)', kind: 'filter', forcedBy: 'Enclave', approval: 'CL-12', sample: 'terrain-alone.test.js' },
  { word: 'added', kind: 'when', forcedBy: 'Hideout, Warehouse, Treasury', approval: 'CL-23', sample: 'gained.test.js' },
  // CL-14 (batch 2, Agricultural and Maritime): approved by the owner 2026-12-15 as recommended; Shoreline = Ocean next to land.
  { word: 'shore (derived terrain)', kind: 'terrain', forcedBy: 'Seaweed Farm', approval: 'CL-14', sample: 'shore.test.js' },
  { word: 'notKind', kind: 'filter', forcedBy: 'Fish Trap', approval: 'CL-14', sample: 'not-kind.test.js' },
  { word: 'changed op', kind: 'when', forcedBy: 'Windmill, Brewery, Fountain', approval: 'CL-23', sample: 'changed.test.js' },
  { word: 'create kind target', kind: 'parameter', forcedBy: "Gardener's Cottage", approval: 'CL-14', sample: 'create-copy.test.js' },
  { word: 'excludeEvent', kind: 'parameter', forcedBy: 'Harvester', approval: 'CL-14', sample: 'exclude-event.test.js' },
  { word: 'reach circle', kind: 'parameter', forcedBy: 'Crane, Stable', approval: 'CL-22', sample: 'reach-adjacent-circle.test.js' },
  { word: 'per', kind: 'parameter', forcedBy: 'Clipper, Trading Post, Warrior, Harvest Basket, Fruit Orchard', approval: 'CL-20', sample: 'per-around.test.js' },
  { word: 'read', kind: 'parameter', forcedBy: 'Vault, Warehouse, Fishing Hut', approval: 'CL-20', sample: 'stored.test.js' },
  // CL-15 (batch 3, Civic and Commercial): approved by the owner 2026-12-15 as recommended.
  { word: 'if', kind: 'ruleKey', forcedBy: 'Plot, Jeweller', approval: 'CL-19', sample: 'if.test.js' },
  { word: 'coveredBy + row key range', kind: 'reach', forcedBy: 'Plot', approval: 'CL-15', sample: 'covered-by.test.js' },
  { word: 'chance', kind: 'parameter', forcedBy: 'Fountain', approval: 'CL-15', sample: 'chance.test.js' },
  { word: 'cause', kind: 'parameter', forcedBy: 'Fountain, Warrior', approval: 'CL-24', sample: 'by-move.test.js' },
  { word: 'connected', kind: 'reach', forcedBy: 'Town Hall', approval: 'CL-15', sample: 'connected.test.js' },
  { word: 'stacksOnSelf + boost per level', kind: 'rowKey', forcedBy: 'Obelisk', approval: 'CL-15', sample: 'stacks-on-self.test.js' },
  { word: 'pattern + heirlooms + unremovable', kind: 'filter', forcedBy: 'Temple Wing', approval: 'CL-15', sample: 'pattern.test.js' },
  // CL-16 (batch 4, Martial and Frontier): approved by the owner 2026-12-15 as recommended.
  { word: 'triggered', kind: 'when', forcedBy: 'Field Hospital', approval: 'CL-16', sample: 'triggered.test.js' },
  { word: 'direction random', kind: 'parameter', forcedBy: 'Ballista', approval: 'CL-16', sample: 'direction-random.test.js' },
  // CL-17 (batch 5, councillors and modifiers): approved by the owner 2026-12-15 as recommended.
  { word: 'off-board pieces (council, equipped)', kind: 'rowKey', forcedBy: 'every councillor', approval: 'CL-17', sample: 'offboard.test.js' },
  { word: 'vote', kind: 'when', forcedBy: 'Merchant', approval: 'CL-17', sample: 'vote.test.js' },
  { word: 'minVotes', kind: 'ruleKey', forcedBy: 'Druid', approval: 'CL-17', sample: 'min-votes.test.js' },
  { word: 'neighbours tags, terrain', kind: 'filter', forcedBy: 'Ranger, Harpoon', approval: 'CL-17', sample: 'neighbours-tags.test.js' },
  { word: 'paint, Wild, painted', kind: 'filter', forcedBy: 'Rainbow Paint, Ingots', approval: 'CL-17', sample: 'paint.test.js' },
  { word: 'Ghost Paint swap', kind: 'parameter', forcedBy: 'Ghost Paint', approval: 'CL-17', sample: 'ghost-paint.test.js' },
  { word: 'modify sign', kind: 'parameter', forcedBy: 'Fawkes Mask', approval: 'CL-17', sample: 'modify-sign.test.js' },
];
