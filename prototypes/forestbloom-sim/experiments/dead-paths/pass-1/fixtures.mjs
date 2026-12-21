// Pass 1 fixtures: tiny deterministic boards, positive case + control per interaction.
// cfg: waves, Shape D, scalar soil (fixed at 0), no soil writers. <=5x5, <=6 seasons. Writes out/fixtures/traces.json.
import fs from 'node:fs';
import { CONFIG } from '../../../src/config.js';
import { makeState, placeTree, canPlace } from '../../../src/board.js';
import { runSeason } from '../../../src/season.js';
import { presetByName } from '../../../src/presets.js';
import { REACTION_PRESETS } from '../../../src/presets.js';

const CFG = { ...CONFIG, boardSize: 5, chainMode: 'waves', scoring: 'd', soilModel: 'scalar', presetSet: 'reaction', breedMode: 'hand', mutationChance: 0 };
const P = (name) => structuredClone(REACTION_PRESETS.find((p) => p.name === name) ?? presetByName(name));
const G = (name, tags, rule, extra = {}) => ({ name, tags, lifespan: 10, breedAge: 99, breedCooldown: 3, rules: [rule], ...extra });
const noBreed = (g) => ({ ...g, breedAge: 99 }); // keep board breeding out unless the fixture is about birth

function run(id, interaction, kind, trees, { seasons = 1, plant = null, seed = 1, probe } = {}) {
  const s = makeState(seed, CFG);
  for (const t of trees) placeTree(s, t.genome, t.x, t.y, { age: t.age ?? 3 });
  const soil0 = [...s.cells.values()].map((c) => c.soil).join();
  const log = [], events = [];
  const origEmit = s.events;
  for (let k = 0; k < seasons; k++) {
    const v0 = s.vitality, n0 = s.chainLog.length;
    runSeason(s, k === 0 ? plant : null);
    log.push({ season: k, gained: s.vitality - v0,
      fired: s.chainLog.slice(n0).map((e) => ({ wave: e.wave, tree: e.name, id: e.listenerId, event: e.event, targets: e.targets, fizzled: e.fizzled, base: e.base, own: e.own, wakers: e.wakers.length, value: e.value })) });
  }
  const soilOk = [...s.cells.values()].map((c) => c.soil).join() === soil0;
  const board = [...s.cells.values()].filter((c) => c.tree || c.snag).map((c) => `${c.x},${c.y}:${c.tree ? c.tree.genome.name + '@' + c.tree.age + '/L' + c.tree.genome.lifespan : 'snag' + (c.snag.blight ? '(blight)' : '')}`);
  return { id, interaction, kind, seed, seasons, soilOk, vitality: s.vitality, board, hand: s.hand.length, log, probe: probe?.(s) };
}

const conifer = (name = 'Target') => G(name, ['conifer'], { when: { every: 9 }, reach: { range: 1 }, do: [{ verb: 'add', amount: 1 }] });
const remover = G('Remover', ['broadleaf'], { when: { every: 1 }, reach: { range: 1 }, filter: { tags: ['conifer'] }, do: [{ verb: 'change', op: 'remove' }] });
const oak = noBreed(P('Oak'));

const F = [
  // 1. Removal and snag clearance: death vs remove, when planting is legal again.
  run('F1a', 'removal', 'positive', [{ genome: remover, x: 1, y: 2 }, { genome: conifer(), x: 2, y: 2, age: 1 }, { genome: noBreed(P('Rowan')), x: 3, y: 2 }],
    { probe: (s) => ({ plantable_2_2: canPlace(s, 2, 2) }) }),
  run('F1b', 'removal', 'control: no snag clearer', [{ genome: remover, x: 1, y: 2 }, { genome: conifer(), x: 2, y: 2, age: 1 }],
    { seasons: 3, probe: (s) => ({ plantable_2_2: canPlace(s, 2, 2) }) }),
  run('F1c', 'removal', 'positive: remove event heard by Elder relay', [{ genome: remover, x: 1, y: 2 }, { genome: conifer(), x: 2, y: 2, age: 1 },
    { genome: noBreed(P('Rowan')), x: 3, y: 2 }, { genome: noBreed(P('Elder')), x: 3, y: 3 }, { genome: noBreed(P('Hawthorn')), x: 4, y: 3 }]),
  // 2. Activation and relays.
  run('F2a', 'activation', 'positive: planted -> roots activate', [{ genome: noBreed(P('Aspen')), x: 2, y: 2 }, { genome: oak, x: 3, y: 2 }, { genome: noBreed(P('Hawthorn')), x: 2, y: 3 }],
    { plant: { genome: noBreed(P('Birch')), x: 1, y: 2 } }),
  run('F2b', 'activation', 'control: ineligible target (aura only)', [{ genome: noBreed(P('Aspen')), x: 2, y: 2 }, { genome: noBreed(P('Birch')), x: 3, y: 2 }],
    { plant: { genome: noBreed(P('Willow')), x: 1, y: 2 } }),
  run('F2c', 'activation', 'two wakers, one fire', [
    { genome: G('ActA', ['broadleaf'], { when: { every: 1 }, reach: { range: 1 }, filter: { tags: ['flowering'] }, do: [{ verb: 'activate' }] }), x: 1, y: 2 },
    { genome: G('ActB', ['broadleaf'], { when: { every: 1 }, reach: { range: 1 }, filter: { tags: ['flowering'] }, do: [{ verb: 'activate' }] }), x: 3, y: 2 },
    { genome: G('Scorer', ['flowering'], { when: { every: 4 }, reach: { range: 0 }, do: [{ verb: 'add', amount: 10 }] }), x: 2, y: 2 }]),
  run('F2d', 'activation', 'D4: on activate beside activated tree, not targeted', [
    { genome: G('ActA', ['broadleaf'], { when: { every: 1 }, reach: { range: 1 }, filter: { tags: ['flowering'] }, do: [{ verb: 'activate' }] }), x: 0, y: 2 },
    { genome: G('Scorer', ['flowering'], { when: { every: 4 }, reach: { range: 0 }, do: [{ verb: 'add', amount: 10 }] }), x: 1, y: 2 },
    { genome: noBreed(P('Hawthorn')), x: 2, y: 2 }]),
  // 3. Timer modification.
  run('F3a', 'timer', 'positive: Willow shortens every 2', [{ genome: noBreed(P('Willow')), x: 1, y: 2 }, { genome: oak, x: 2, y: 2 }], { seasons: 4 }),
  run('F3b', 'timer', 'control: every 1 at minimum', [{ genome: noBreed(P('Willow')), x: 1, y: 2 },
    { genome: G('Every1', ['broadleaf'], { when: { every: 1 }, reach: { range: 1 }, do: [{ verb: 'add', amount: 10 }] }), x: 2, y: 2 }], { seasons: 4 }),
  run('F3c', 'timer', 'baseline: every 2 without Willow', [{ genome: oak, x: 2, y: 2 }, { genome: conifer('Filler'), x: 1, y: 2 }], { seasons: 4 }),
  // 4. Boost and direct scoring.
  run('F4a', 'boost', 'positive: scorer in Birch aura', [{ genome: noBreed(P('Birch')), x: 1, y: 2 }, { genome: G('Every1', ['broadleaf'], { when: { every: 1 }, reach: { range: 0 }, do: [{ verb: 'add', amount: 10 }] }), x: 2, y: 2 }]),
  run('F4b', 'boost', 'control: scorer out of aura', [{ genome: noBreed(P('Birch')), x: 0, y: 2 }, { genome: G('Every1', ['broadleaf'], { when: { every: 1 }, reach: { range: 0 }, do: [{ verb: 'add', amount: 10 }] }), x: 2, y: 2 }]),
  run('F4c', 'boost', 'aura on relay vs terminal: boosted activator', [{ genome: noBreed(P('Birch')), x: 0, y: 1 },
    { genome: G('ActA', ['broadleaf'], { when: { every: 1 }, reach: { range: 1 }, filter: { tags: ['flowering'] }, do: [{ verb: 'activate' }] }), x: 1, y: 2 },
    { genome: G('Scorer', ['flowering'], { when: { every: 4 }, reach: { range: 0 }, do: [{ verb: 'add', amount: 10 }] }), x: 2, y: 2 }]),
  // 5. Birth.
  run('F5a', 'birth', 'positive: Linden with partner + birth listener', [{ genome: noBreed(P('Linden')), x: 1, y: 2 }, { genome: oak, x: 2, y: 2 },
    { genome: G('Midwife', ['conifer'], { when: { on: 'birth' }, reach: { range: 1 }, do: [{ verb: 'add', amount: 5 }] }), x: 1, y: 3 }], { seasons: 2 }),
  run('F5b', 'birth', 'control: Linden alone', [{ genome: noBreed(P('Linden')), x: 1, y: 2 },
    { genome: G('Midwife', ['conifer'], { when: { on: 'birth' }, reach: { range: 2 }, do: [{ verb: 'add', amount: 5 }] }), x: 3, y: 3 }], { seasons: 2 }),
  run('F5c', 'birth', 'board breeding emits birth', [{ genome: { ...P('Oak'), breedAge: 1 }, x: 1, y: 2 }, { genome: { ...P('Oak'), breedAge: 1 }, x: 2, y: 2 },
    { genome: G('Midwife', ['conifer'], { when: { on: 'birth' }, reach: { range: 1 }, do: [{ verb: 'add', amount: 5 }] }), x: 1, y: 3 }]),
  // 6. Spatial: only the reach shape changes.
  run('F6a', 'spatial', 'blocked: cross reach, target diagonal', [
    { genome: G('ActX', ['broadleaf'], { when: { every: 1 }, reach: { range: 1, shape: 'cross' }, filter: { tags: ['flowering'] }, do: [{ verb: 'activate' }] }), x: 1, y: 1 },
    { genome: G('Scorer', ['flowering'], { when: { every: 4 }, reach: { range: 0 }, do: [{ verb: 'add', amount: 10 }] }), x: 2, y: 2 }]),
  run('F6b', 'spatial', 'legal: diagonal reach, same board', [
    { genome: G('ActX', ['broadleaf'], { when: { every: 1 }, reach: { range: 1, shape: 'diagonal' }, filter: { tags: ['flowering'] }, do: [{ verb: 'activate' }] }), x: 1, y: 1 },
    { genome: G('Scorer', ['flowering'], { when: { every: 4 }, reach: { range: 0 }, do: [{ verb: 'add', amount: 10 }] }), x: 2, y: 2 }]),
  // D2 probe: add to cooldown scores as vitality.
  run('F7', 'grammar probe', 'D2: add to cooldown', [{ genome: G('CoolAdd', ['broadleaf'], { when: { every: 1 }, reach: { range: 1 }, do: [{ verb: 'add', amount: 7, to: 'cooldown' }] }), x: 1, y: 2 }, { genome: conifer(), x: 2, y: 2 }]),
];

fs.mkdirSync('out/fixtures', { recursive: true });
fs.writeFileSync('out/fixtures/traces.json', JSON.stringify(F, null, 1));
for (const f of F) console.log(`${f.id} ${f.kind} | V=${f.vitality} soilOk=${f.soilOk} | ${f.board.join(' ')} | ${f.log.map((l) => `s${l.season}:+${l.gained} [${l.fired.map((e) => `${e.tree}/${e.event}${e.wakers > 1 ? '×' + e.wakers : ''}`).join(',')}]`).join(' ')}${f.probe ? ' ' + JSON.stringify(f.probe) : ''}`);
