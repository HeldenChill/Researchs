// Buildings the game creates (source "Buildings the Game Creates, and Hazards"), when they carry a rule.
// Plain map kinds with no rule are NATURE_ROWS in words.js. Not counted in any guild total.
import { houseStep } from './civic.js';
const add = (value, extra = {}) => ({ word: 'add', value, ...extra });
const every = (n, extra = {}) => ({ kind: 'every', n, ...extra });
const row = (r) => ({ guild: null, tier: 'standard', ...r });

export const createdRows = [
  row({ name: 'Manure', tags: [], overwritable: true, takesMult: false,
    note: '1 gold when removed.',
    rules: [{ when: { kind: 'signal', event: 'removed', reach: 'self' }, do: [add(1, { to: 'gold' })] }] }),
  row({ name: 'Wheat Field (grown)', tags: ['Crop', 'Farm'], note: 'Grown Wheat Field: no further effect.', rules: [] }),
  row({ name: 'Sunflower Field (grown)', tags: ['Crop', 'Farm', 'Flowers'],
    note: 'Grown Sunflower Field: every 3 weeks after it has grown (not on the week it grew), and when triggered, +30 per other Crop in range 3.',
    rules: [{ when: every(3, { alsoOnPlaceWeek: false }), select: { reach: 'range', range: 3, filter: { tags: ['Crop'] }, pick: 'all' }, do: [add(30, { per: 'target' })] }] }),
  row({ name: 'Fruit Orchard (grown)', tags: ['Crop', 'Farm'],
    note: 'Grown Fruit Orchard: +1 own Mult per adjacent Apiary.',
    rules: [{ when: { kind: 'passive' }, select: { reach: 'self' }, do: [{ word: 'boost', value: 1, per: { select: { reach: 'adjacent', filter: { kind: 'Apiary' }, pick: 'all' } } }] }] }),
  row({ name: 'Vineyard (grown)', tags: ['Crop', 'Farm', 'Luxury'], note: 'Grown Vineyard: no further effect.', rules: [] }),
  row({ name: 'Cotton Field (grown)', tags: ['Crop', 'Farm'], note: 'Grown Cotton Field: no further effect.', rules: [] }),
  row({ name: 'Ash', tags: [], note: 'What Campfire turns into; turns back into Campfire when triggered.',
    rules: [{ when: { kind: 'triggered' }, do: [{ word: 'change', op: 'transform', kind: 'Campfire', select: { reach: 'self' } }] }] }),
];

// House stages (source: Civic note under the table). Each changes at the end of the week when in range of or adjacent
// to what its stage needs; triggered by another building it changes without the condition. Estate: +250 when triggered.
const stage = (name, tags, pts, next) => row({ name, tags: ['Residence', 'House'], tier: 'latest',
  note: `End of week: if in range of or adjacent to a ${tags.join(' or ')}, +${pts} and turns into ${next}.`, rules: [houseStep(tags, pts, next)] });
export const houseRows = [
  stage('Hut', ['Provisioner'], 100, 'Homestead'),
  stage('Homestead', ['Healing', 'Trader'], 130, 'Tenement'),
  stage('Tenement', ['Entertainment', 'Training'], 170, 'Townhouse'),
  stage('Townhouse', ['Luxury', 'Sacred'], 220, 'Estate'),
  row({ name: 'Estate', tags: ['Residence', 'House'], note: 'Final stage: +250 each time it is triggered (CL-16 P4-a).',
    rules: [{ when: { kind: 'triggered' }, do: [add(250)] }] }),
];
export const createdHeld = [];
