// Councillors (15) as rows, guild 'Council'. Source: source/council-guide.txt (deilru Council Guide).
// A councillor has no tile (off-board piece, CL-17 P5-a): its state is its vote count.
// Mult table (source): votes 1-2 +0.25, 3-4 +0.5, 5 +0.75, then +0.25 per vote. Vote 2 and vote 4 give the own effect.
const row = (r) => ({ guild: 'Council', tier: 'standard', tags: [], rules: [], cap: 1000, ...r });
const vote = (n, d, extra = {}) => ({ when: { kind: 'vote', n }, ...extra, do: [].concat(d) });
const gain = (to, v = 1) => ({ word: 'add', value: v, to });
const G = (filter) => ({ reach: 'global', filter, pick: 'all' });
const P = (minVotes, filter, d) => ({ when: { kind: 'passive' }, minVotes, select: { reach: 'global', filter }, do: [d] });
const mult = (name, targets, v2, v4, rules = []) => row({ name, note: `Mult to ${targets.join(', ')} by vote count. Vote 2: ${v2}. Vote 4: ${v4}.`, councilTargets: targets,
  rules: [{ when: { kind: 'passive' }, minVotes: 1, select: { reach: 'global', filter: { building: true, tags: targets } }, do: [{ word: 'boost', value: { read: 'councilMult' } }] }, ...rules] });

export const councilRows = [
  mult('Admiral', ['Ship', 'Fortification'], 'heirloom Captain\'s Hat (count only)', 'Ship range +2', [
    vote(2, gain('heirlooms')), P(4, { tags: ['Ship'] }, { word: 'modify', what: 'range', by: 2 })]),
  mult('Druid', ['Nature', 'Sacred'], '1 Blueprint pack for Nature and Sacred (count only)', 'Nature also counts as Sacred', [
    vote(2, gain('blueprints')),
    { when: { kind: 'passive' }, minVotes: 4, select: { reach: 'global', filter: { tags: ['Nature'] } }, do: [{ word: 'modify', what: 'tags', tags: ['Sacred'] }] }]),
  mult('Cultivator', ['Farm', 'Irrigator'], 'a Reservoir Blueprint (count only)', 'heirloom Scythe (count only); from vote 5 on, each vote harvests Crops back to empty fields', [
    vote(2, gain('blueprints')), vote(4, gain('heirlooms')),
    ...['Wheat Field', 'Fruit Orchard', 'Sunflower Field', 'Cotton Field', 'Vineyard'].map((k) => vote(['5+'], { word: 'change', op: 'transform', kind: k }, { select: G({ kind: `${k} (grown)` }) }))]),
  mult('Ranger', ['Husbandry', 'Fishing'], 'Forest also counts as Husbandry', 'Husbandry and Fishing adjacent to each other both get +1.5 Mult', [
    { when: { kind: 'passive' }, minVotes: 2, select: { reach: 'global', filter: { kind: 'Forest' } }, do: [{ word: 'modify', what: 'tags', tags: ['Husbandry'] }] },
    { when: { kind: 'passive' }, minVotes: 4, select: { reach: 'global', filter: { building: true, tags: ['Husbandry'], neighbours: { tags: ['Fishing'] } } }, do: [{ word: 'boost', value: 1.5 }] },
    { when: { kind: 'passive' }, minVotes: 4, select: { reach: 'global', filter: { building: true, tags: ['Fishing'], neighbours: { tags: ['Husbandry'] } } }, do: [{ word: 'boost', value: 1.5 }] }]),
  mult('Tycoon', ['Manufacturer', 'Residence'], 'Nature also counts as Resource', 'Residences without Fortification turn into Plots, 1 gold each', [
    P(2, { tags: ['Nature'] }, { word: 'modify', what: 'tags', tags: ['Resource'] }),
    vote(4, [{ word: 'add', value: 1, to: 'gold', per: 'target' }, { word: 'change', op: 'transform', kind: 'Plot' }], { select: G({ building: true, tags: ['Residence'], notTags: ['Fortification'], notKind: ['Plot'] }) })]),
  mult('Politician', ['Monument', 'Luxury'], '1 vote for another councillor', 're-pick guilds (draw, out of scope)', [
    vote(2, { word: 'add', value: 1, to: 'councilVote', councillor: 'randomOther' })]),
  mult('Witch', ['Arcane', 'Healing'], 'Healing range +1 (+3 within a Hazard range: Hazards not modelled)', 'within a Hazard range, a triggered building triggers again (Hazards not modelled)', [
    P(2, { building: true, tags: ['Healing'] }, { word: 'modify', what: 'range', by: 1 })]),
  mult('Fool', ['Entertainment', 'Stall'], '1 Entertainment Blueprint pack (count only)', 'heirloom Jester\'s Hat (count only)', [
    vote(2, gain('blueprints')), vote(4, gain('heirlooms'))]),
  mult('Warrior', ['Training', 'Woodworking'], 'Training range +1 per 3 adjacent Nature', 'each time you build Woodworking, 1 Remove', [
    { when: { kind: 'signal', event: 'created', reach: 'global', cause: 'move', filter: { tags: ['Woodworking'] } }, minVotes: 4, do: [{ word: 'add', value: 1, to: 'removes' }] },
    { when: { kind: 'passive' }, minVotes: 2, select: { reach: 'global', filter: { building: true, tags: ['Training'] } }, do: [{ word: 'modify', what: 'range', by: 1, per: { select: { from: 'target', reach: 'adjacent', filter: { tags: ['Nature'] } }, each: 3 } }] }]),
  mult('Inventor', ['Engineering', 'Provisioner'], 'each time a building in a Provisioner range triggers, 5% chance of 1 Reroll', 'building Engineering gives adjacent buildings +0.1 Mult', [
    { when: { kind: 'signal', event: 'ran', reach: 'global', filter: { neighbours: { reach: 'coveredBy', tags: ['Provisioner'] } } }, minVotes: 2, do: [{ ...gain('rerolls'), chance: 0.05 }] },
    { when: { kind: 'signal', event: 'created', reach: 'global', cause: 'move', filter: { tags: ['Engineering'] } }, minVotes: 4, select: { reach: 'adjacent', from: 'event', filter: { building: true }, pick: 'all' }, do: [{ word: 'boost', value: 0.1 }] }]),
  row({ name: 'Merchant', councilTargets: ['Trader'], note: 'No Mult. Votes 1, 3 and each from 5: 5 gold. From vote 2: each time a Trader triggers, 25% chance of 1 gold. Vote 4: shop 25% cheaper (out of scope). ',
    rules: [vote([1, 3, '5+'], gain('gold', 5)),
      { when: { kind: 'signal', event: 'ran', reach: 'global', filter: { tags: ['Trader'] } }, minVotes: 2, do: [{ ...gain('gold'), chance: 0.25 }] }] }),
  row({ name: 'Wizard', note: 'No Mult. Vote 1: Arcane buildings join the draws (out of scope). Votes 2, 3 and each from 5: 1 Potion. Vote 4: Purple Paint among upgrades (out of scope).',
    rules: [vote([2, 3, '5+'], gain('potions'))] }),
  row({ name: 'Artist', note: 'No Mult. Votes 1, 3 and each from 5: 1 Paint (count only). Votes 2 and 4: +1 consumable slot (out of scope).',
    rules: [vote([1, 3, '5+'], gain('paints'))] }),
  row({ name: 'Antiquarian', note: 'No Mult. Votes 1, 3 and each from 5: 1 Tome or Gem; vote 2 Jewellery Box or Bookshelf; vote 4 an heirloom box (all count only, heirlooms).',
    rules: [vote([1, 2, 3, 4, '5+'], gain('heirlooms'))] }),
  row({ name: 'Spymaster', note: 'No Mult. Vote 1: Rogues buildings join the draws (out of scope). Votes 2, 3 and each from 5: 1 vote for another seated councillor. Vote 4: Bribe (out of scope).',
    rules: [vote([2, 3, '5+'], { word: 'add', value: 1, to: 'councilVote', councillor: 'randomOtherSeated' })] }),
];

export const councilHeld = [];
