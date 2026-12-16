// Showcase objects. Each lists its rules as word chips (copied from prototypes/combolands-sim/src/rows)
// and a short board story. `fresh` marks a word added in Pass 3, with the decision that approved it.
import { C, GUILD, VERB, verbOf } from './theme';

export type Chip = { t: string; k: 'when' | 'select' | 'do' | 'limit' | 'thing'; fresh?: string };
export type Step =
  | { t: 'piece'; id: string; at: [number, number]; name: string; colour: string }
  | { t: 'cap'; text: string }
  | { t: 'hl'; rule: number }
  | { t: 'reach'; at: [number, number]; w: number; h: number }
  | { t: 'unreach' }
  | { t: 'dim'; ids: string[] }
  | { t: 'undim' }
  | { t: 'float'; id: string; text: string }
  | { t: 'zap'; from: string; to: string; k: 'when' | 'do' | 'boost' }
  | { t: 'remove'; id: string }
  | { t: 'transform'; id: string; name: string; colour: string }
  | { t: 'badge'; id: string; text: string }
  | { t: 'counter'; text: string }
  | { t: 'week'; text: string }
  | { t: 'pulse'; id: string }
  | { t: 'wait'; s: number };

export interface Showcase {
  key: string; name: string; group: string; source: string; code: string;
  rules: Chip[][]; map: string[]; offboard?: boolean; steps: Step[]; teaches: string;
}

const P = (id: string, at: [number, number], name: string, colour: string): Step => ({ t: 'piece', id, at, name, colour });
const CROP = '#A3B86A';
const RES = GUILD.Civic;

export const SHOWCASE: Showcase[] = [
  {
    key: 'lumberyard', name: 'Lumberyard', group: 'Industrial', teaches: 'Base words only: a timer, a reach, a filter, one Do word.',
    source: 'Every 4 weeks creates 1 Lumber on a random adjacent tile. Only built next to Forest.',
    code: `needs: [{ reach: 'adjacent', filter: { kind: 'Forest' }, min: 1 }],
rules: [{ when: every(4),
  select: { reach: 'adjacent', filter: { tileOrOverwritable: true }, pick: 1 },
  do: [{ word: 'change', op: 'create', kind: 'Lumber' }] }]`,
    rules: [[{ t: 'needs: next to Forest', k: 'limit' }], [{ t: 'every 4 weeks', k: 'when' }, { t: 'adjacent', k: 'select' }, { t: 'tile empty', k: 'select' }, { t: 'change: create Lumber', k: 'do' }]],
    map: ['gggggg', 'gggggg', 'gggggg', 'gggggg'],
    steps: [
      P('f', [1, 1], 'Forest', '#4F7A3A'),
      { t: 'cap', text: 'It may only be built next to a Forest. That is a placement rule, checked before it exists.' },
      { t: 'hl', rule: 0 },
      P('ly', [2, 1], 'Lumber yard', GUILD.Industrial),
      { t: 'week', text: 'week 1' }, { t: 'wait', s: 0.3 }, { t: 'week', text: 'week 2' }, { t: 'wait', s: 0.3 }, { t: 'week', text: 'week 3' }, { t: 'wait', s: 0.3 }, { t: 'week', text: 'week 4' },
      { t: 'hl', rule: 1 },
      { t: 'cap', text: 'Every 4 weeks it looks at the adjacent tiles and keeps only the empty ones.' },
      { t: 'reach', at: [2, 1], w: 3, h: 3 },
      { t: 'dim', ids: ['f'] },
      { t: 'cap', text: 'change creates a Lumber on one of them.' },
      { t: 'pulse', id: 'ly' },
      P('lu', [3, 2], 'Lumber', '#9C7B4E'),
      { t: 'unreach' }, { t: 'undim' },
    ],
  },
  {
    key: 'windmill', name: 'Windmill', group: 'Agricultural', teaches: 'A signal from another rule: changed, filtered to op grow (CL-14, merged in CL-23).',
    source: 'Each time an adjacent Crop grows on its own, +40 per Residence or Training in range 4.',
    code: `rules: [{ when: { kind: 'signal', event: 'changed', reach: 'adjacent', filter: { tags: ['Crop'], op: ['grow'] } },
  select: range(4, { tags: ['Residence', 'Training'] }),
  do: [add(40, { per: 'target' })] }]`,
    rules: [[{ t: 'on changed op grow, adjacent Crop', k: 'when', fresh: 'CL-23' }, { t: 'range 4', k: 'select' }, { t: 'tags Residence, Training', k: 'select' }, { t: 'add +40 each', k: 'do' }]],
    map: ['ggggggg', 'ggggggg', 'ggggggg', 'ggggggg'],
    steps: [
      P('wm', [2, 1], 'Windmill', GUILD.Agricultural), P('wf', [3, 1], 'Wheat (3 wk)', CROP),
      P('h1', [0, 3], 'Hut', RES), P('h2', [5, 0], 'House', RES), P('h3', [6, 3], 'Hut', RES),
      { t: 'cap', text: 'The Wheat Field has its own rule: after 3 weeks it transforms into its grown form.' },
      { t: 'week', text: 'week 3' },
      { t: 'transform', id: 'wf', name: 'Wheat grown', colour: '#C9A227' },
      { t: 'cap', text: 'Growing on its own sends a changed signal with op grow. The op filter keeps out a Crop changed by another building. The reduce merged the old grown word into changed {op} (CL-23).' },
      { t: 'zap', from: 'wf', to: 'wm', k: 'when' },
      { t: 'hl', rule: 0 },
      { t: 'reach', at: [3, 1.5], w: 7, h: 4 },
      { t: 'cap', text: 'The Windmill counts Residences in range 4: three here. The Hut at the far right is 4 tiles away and still counts.' },
      { t: 'float', id: 'h1', text: '+40' }, { t: 'float', id: 'h2', text: '+40' }, { t: 'float', id: 'h3', text: '+40' },
      { t: 'counter', text: 'score 120' }, { t: 'unreach' },
    ],
  },
  {
    key: 'warehouse', name: 'Warehouse', group: 'Maritime', teaches: 'Memory on a piece: a store counter, filled by an added-to-score signal and released only when triggered.',
    source: 'Each time another building in range 3 scores, stores that score times its Mult; when triggered releases it all as its own score and resets to 0.',
    code: `rules: [
  { when: { kind: 'signal', event: 'added', range: 3, filter: { to: ['score'], building: true, notKind: ['Warehouse'] } },
    do: [add({ read: 'event' }, { to: 'store' })] },
  { when: { kind: 'triggered' }, do: [add({ read: 'store' }), add({ read: 'store', times: -1 }, { to: 'store' })] } ]`,
    rules: [
      [{ t: 'on added to score, range 3', k: 'when', fresh: 'CL-23' }, { t: 'notKind Warehouse', k: 'select', fresh: 'CL-14' }, { t: 'add read event to store', k: 'do', fresh: 'CL-20' }],
      [{ t: 'when triggered', k: 'when', fresh: 'CL-16' }, { t: 'add read store', k: 'do', fresh: 'CL-20' }, { t: 'add minus store to store', k: 'do', fresh: 'CL-20' }],
    ],
    map: ['gggggg', 'gggggg', 'gggggg', 'gggggg'],
    steps: [
      P('wh', [2, 1], 'Ware house', GUILD.Maritime), P('q', [4, 1], 'Quarry', GUILD.Industrial), P('m', [0, 3], 'Mine', GUILD.Industrial),
      { t: 'badge', id: 'wh', text: 'store 0' },
      { t: 'hl', rule: 0 },
      { t: 'cap', text: 'When a building in range 3 scores, the Warehouse hears the added signal (to score) and keeps the amount.' },
      { t: 'float', id: 'q', text: '+40' }, { t: 'zap', from: 'q', to: 'wh', k: 'when' }, { t: 'badge', id: 'wh', text: 'store 40' },
      { t: 'float', id: 'm', text: '+30' }, { t: 'zap', from: 'm', to: 'wh', k: 'when' }, { t: 'badge', id: 'wh', text: 'store 70' },
      { t: 'cap', text: 'The amount lives on the piece, not in the town score. That is a counter on a piece.' },
      P('tr', [1, 2], 'Treasury', GUILD.Civic),
      { t: 'hl', rule: 1 },
      { t: 'cap', text: 'Its second rule runs only when another building activates it. Then it scores everything, and adds minus the store to empty it. No reset word needed (CL-20).' },
      { t: 'zap', from: 'tr', to: 'wh', k: 'do' }, { t: 'float', id: 'wh', text: '+70' }, { t: 'badge', id: 'wh', text: 'store 0' },
      { t: 'counter', text: 'score 140' },
    ],
  },
  {
    key: 'townhall', name: 'Town Hall', group: 'Civic', teaches: 'A new reach: connected, a flood fill along orthogonal neighbours (CL-15).',
    source: 'When built, +50 per connected Residence (connections are orthogonal).',
    code: `rules: [{ when: { kind: 'placed' },
  select: { reach: 'connected', filter: { tags: ['Residence'] }, pick: 'all' },
  do: [add(50, { per: 'target' })] }]`,
    rules: [[{ t: 'when placed', k: 'when' }, { t: 'connected', k: 'select', fresh: 'CL-15' }, { t: 'tags Residence', k: 'select' }, { t: 'add +50 each', k: 'do' }]],
    map: ['gggggg', 'gggggg', 'gggggg', 'gggggg'],
    steps: [
      P('a', [1, 1], 'Hut', RES), P('b', [1, 2], 'House', RES), P('c', [2, 2], 'Hut', RES), P('d', [3, 2], 'Hut', RES), P('x', [4, 0], 'Hut', RES),
      { t: 'cap', text: 'Range and adjacent measure distance. connected follows a path instead: tile to tile, never diagonal.' },
      P('th', [2, 1], 'Town Hall', GUILD.Civic),
      { t: 'hl', rule: 0 },
      { t: 'zap', from: 'th', to: 'a', k: 'when' }, { t: 'zap', from: 'a', to: 'b', k: 'when' }, { t: 'zap', from: 'b', to: 'c', k: 'when' }, { t: 'zap', from: 'c', to: 'd', k: 'when' },
      { t: 'dim', ids: ['x'] },
      { t: 'cap', text: 'Four Residences join the chain. The Hut at top right touches only by a corner, so it is left out.' },
      { t: 'float', id: 'a', text: '+50' }, { t: 'float', id: 'b', text: '+50' }, { t: 'float', id: 'c', text: '+50' }, { t: 'float', id: 'd', text: '+50' },
      { t: 'counter', text: 'score 200' }, { t: 'undim' },
    ],
  },
  {
    key: 'fishinghut', name: 'Fishing Hut', group: 'Maritime', teaches: 'A derived terrain, shore (CL-14), and a value read from the piece itself: its Mult above 1.',
    source: 'Adds the part of its own Mult above 1 to the Mult of Fishing in range 5, not other Fishing Huts.',
    code: `placedOn: ['shore'],
rules: [{ when: { kind: 'passive' },
  select: { reach: 'range', range: 5, filter: { tags: ['Fishing'], notKind: ['Fishing Hut'] } },
  do: [{ word: 'boost', value: { read: 'ownMultAbove1' } }] }]`,
    rules: [[{ t: 'placed on shore', k: 'thing', fresh: 'CL-14' }], [{ t: 'always', k: 'when' }, { t: 'range 5, tags Fishing', k: 'select' }, { t: 'notKind Fishing Hut', k: 'select', fresh: 'CL-14' }, { t: 'boost by read own Mult above 1', k: 'do', fresh: 'CL-20' }]],
    map: ['gggooo', 'gggooo', 'ggoooo', 'ggoooo'],
    steps: [
      { t: 'cap', text: 'Shore is not a fourth terrain. It is an Ocean tile with land on any of its 8 neighbours. The owner settled this in CL-14.' },
      { t: 'hl', rule: 0 },
      P('fh', [3, 1], 'Fishing Hut', GUILD.Maritime),
      { t: 'badge', id: 'fh', text: '×3' },
      P('fb', [4, 2], 'Fishing Boat', GUILD.Maritime), P('fh2', [3, 3], 'Fishing Hut', GUILD.Maritime),
      { t: 'hl', rule: 1 },
      { t: 'cap', text: 'Walls gave this Hut ×3. It hands on the part above 1, so +2, to other Fishing in range 5.' },
      { t: 'dim', ids: ['fh2'] },
      { t: 'zap', from: 'fh', to: 'fb', k: 'boost' }, { t: 'badge', id: 'fb', text: '×3' },
      { t: 'cap', text: 'The other Fishing Hut is excluded by notKind, so Huts cannot feed each other in a loop.' },
      { t: 'undim' },
    ],
  },
  {
    key: 'sawmill', name: 'Sawmill', group: 'Industrial', teaches: 'activate and modify together, and a Do step that runs only if the one before it succeeded.',
    source: 'Every 3 weeks activates up to 1 Engineering or Manufacturer in range 3. Each week it removes 1 adjacent Lumber and gains 1 more target.',
    code: `rules: [
  { when: every(3), select: { reach: 'range', range: 3, filter: { tags: ['Engineering', 'Manufacturer'], canBeActivated: true }, pick: 1, growsWith: 'targets' },
    do: [{ word: 'activate' }] },
  { when: every(1), select: { reach: 'adjacent', filter: { kind: 'Lumber' }, pick: 1 },
    do: [{ word: 'change', op: 'remove' }, { word: 'modify', what: 'targets', by: 1, select: self, onlyIfPrevious: true }] } ]`,
    rules: [
      [{ t: 'every week', k: 'when' }, { t: 'adjacent Lumber', k: 'select' }, { t: 'change: remove', k: 'do' }, { t: 'then modify own targets +1', k: 'do' }],
      [{ t: 'every 3 weeks', k: 'when' }, { t: 'range 3, Engineering', k: 'select' }, { t: 'activate (targets)', k: 'do' }],
    ],
    map: ['gggggg', 'gggggg', 'gggggg', 'gggggg'],
    steps: [
      P('sm', [2, 1], 'Sawmill', GUILD.Industrial), P('l1', [1, 1], 'Lumber', '#9C7B4E'), P('l2', [2, 2], 'Lumber', '#9C7B4E'),
      P('s1', [4, 0], 'Smelter', GUILD.Industrial), P('s2', [4, 3], 'Smelter', GUILD.Industrial),
      { t: 'badge', id: 'sm', text: 'targets 1' },
      { t: 'hl', rule: 0 },
      { t: 'week', text: 'week 1' },
      { t: 'cap', text: 'Each week it removes one adjacent Lumber. Only if that worked does the second step run: modify its own target count.' },
      { t: 'remove', id: 'l1' }, { t: 'badge', id: 'sm', text: 'targets 2' },
      { t: 'week', text: 'week 2' }, { t: 'remove', id: 'l2' }, { t: 'badge', id: 'sm', text: 'targets 3' },
      { t: 'hl', rule: 1 },
      { t: 'week', text: 'week 3' },
      { t: 'cap', text: 'On week 3 it activates buildings in range 3. modify raised how many, so both Smelters fire.' },
      { t: 'zap', from: 'sm', to: 's1', k: 'do' }, { t: 'float', id: 's1', text: '+40' },
      { t: 'zap', from: 'sm', to: 's2', k: 'do' }, { t: 'float', id: 's2', text: '+40' },
    ],
  },
  {
    key: 'portal', name: 'Portal', group: 'Arcane', teaches: 'No rule at all: a row key that changes what adjacent means for everyone else (connects, CL-12).',
    source: 'Tiles adjacent to a Portal count as adjacent to every Portal.',
    code: `row({ name: 'Portal', activatable: false, connects: 'all', rules: [] })`,
    rules: [[{ t: "connects: 'all'", k: 'limit', fresh: 'CL-12' }]],
    map: ['ggggggg', 'ggggggg', 'ggggggg', 'ggggggg'],
    steps: [
      P('p1', [1, 1], 'Portal', GUILD.Arcane), P('p2', [5, 2], 'Portal', GUILD.Arcane),
      P('wm', [0, 1], 'Windmill', GUILD.Agricultural), P('wf', [6, 2], 'Wheat', CROP),
      { t: 'hl', rule: 0 },
      { t: 'cap', text: 'The Portal has no When, no Select, no Do. It is data that the adjacent reach reads.' },
      { t: 'zap', from: 'wm', to: 'p1', k: 'when' }, { t: 'zap', from: 'p1', to: 'p2', k: 'when' }, { t: 'zap', from: 'p2', to: 'wf', k: 'when' },
      { t: 'cap', text: 'So the Windmill, next to one Portal, counts the Wheat next to the other as adjacent. Railways work the same way.' },
      { t: 'pulse', id: 'wf' },
    ],
  },
  {
    key: 'merchant', name: 'Merchant', group: 'Council', offboard: true, teaches: 'Off-board pieces (CL-17): councillors sit on a bench outside the map and react to votes.',
    source: 'Votes 1, 3 and each from 5: 5 gold. From vote 2: each time a Trader triggers, 25% chance of 1 gold.',
    code: `rules: [vote([1, 3, '5+'], gain('gold', 5)),
  { when: { kind: 'signal', event: 'ran', reach: 'global', filter: { tags: ['Trader'] } },
    minVotes: 2, do: [{ ...gain('gold'), chance: 0.25 }] }]`,
    rules: [
      [{ t: 'on vote 1, 3, 5+', k: 'when', fresh: 'CL-17' }, { t: 'add 5 gold', k: 'do' }],
      [{ t: 'on ran, global Trader', k: 'when' }, { t: 'minVotes 2', k: 'limit', fresh: 'CL-17' }, { t: 'add 1 gold, chance 25%', k: 'do', fresh: 'CL-15' }],
    ],
    map: ['gggggg', 'gggggg', 'gggggg'],
    steps: [
      { t: 'cap', text: 'Councillors are pieces too, but they sit in a council area off the board. Pass 3 added these areas as one structure.' },
      P('me', [-1, -1], 'Merchant', GUILD.Council),
      { t: 'badge', id: 'me', text: 'votes 0' },
      P('st', [1, 1], 'Statue', GUILD.Civic),
      { t: 'cap', text: 'Building a Statue casts a vote for a seated councillor.' },
      { t: 'zap', from: 'st', to: 'me', k: 'when' }, { t: 'badge', id: 'me', text: 'votes 1' },
      { t: 'hl', rule: 0 }, { t: 'counter', text: 'gold 5' },
      { t: 'zap', from: 'st', to: 'me', k: 'when' }, { t: 'badge', id: 'me', text: 'votes 2' },
      { t: 'hl', rule: 1 },
      P('tp', [4, 1], 'Trading Post', GUILD.Maritime),
      { t: 'cap', text: 'From 2 votes, every Trader that fires anywhere has a 25% chance to pay 1 gold.' },
      { t: 'pulse', id: 'tp' }, { t: 'zap', from: 'tp', to: 'me', k: 'when' }, { t: 'counter', text: 'gold 6' },
    ],
  },
  {
    key: 'rainbow', name: 'Rainbow Paint', group: 'Modifier', teaches: 'A modifier with no rule: paint changes what a piece matches, so every filter reads it differently.',
    source: 'The painted building is Wild: matches every category (and guild).',
    code: `row({ name: 'Rainbow Paint', paint: 'rainbow' })   // filter matching reads paint`,
    rules: [[{ t: 'paint: Wild', k: 'thing', fresh: 'CL-17' }], [{ t: 'Ranch: every 4 weeks', k: 'when' }, { t: 'range 2, Husbandry', k: 'select' }, { t: 'add +40 each', k: 'do' }]],
    map: ['gggggg', 'gggggg', 'gggggg', 'gggggg'],
    steps: [
      P('ra', [2, 1], 'Ranch', GUILD.Agricultural), P('pp', [1, 2], 'Pig Pen', '#B07A5A'), P('q', [3, 2], 'Quarry', GUILD.Industrial),
      { t: 'hl', rule: 1 },
      { t: 'reach', at: [2, 1.5], w: 5, h: 4 },
      { t: 'dim', ids: ['q'] },
      { t: 'cap', text: 'The Ranch counts Husbandry. The Quarry is in range, but its tags do not match.' },
      { t: 'float', id: 'pp', text: '+40' },
      { t: 'undim' }, { t: 'hl', rule: 0 },
      { t: 'transform', id: 'q', name: 'Quarry (Wild)', colour: '#8E5BD0' },
      { t: 'cap', text: 'Paint the Quarry Wild. No rule changed: the filter now reads every tag on it as a match.' },
      { t: 'hl', rule: 1 },
      { t: 'float', id: 'pp', text: '+40' }, { t: 'float', id: 'q', text: '+40' },
      { t: 'unreach' },
    ],
  },
];

export const CHIP_COLOUR = { when: C.when, select: C.select, do: C.do, limit: C.limit, thing: C.thing };
export const chipColour = (c: Chip) => (c.k === 'do' ? verbOf(c.t) : CHIP_COLOUR[c.k]);
export const zapColour = (k: string) => (k === 'when' ? C.when : k === 'do' ? VERB.activate : VERB[k] ?? VERB.activate);
