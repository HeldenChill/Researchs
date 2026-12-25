// Example boards for the explainer, played by the simulator itself: the page never types a score.
// Today's set: group set, waves, Shape D, a dead tree stands two year ends. No mutation, so every load gives the same boards.
// One year is one turn (the simulator calls it a season).
import { CONFIG } from '../../forestbloom-sim/src/config.js';
import { makeState, placeTree, key } from '../../forestbloom-sim/src/board.js';
import { placeStep, endSeason } from '../../forestbloom-sim/src/economy.js';
import { runWaves } from '../../forestbloom-sim/src/waves.js';
import { selectTargets } from '../../forestbloom-sim/src/rules.js';
import { lifeOf } from '../../forestbloom-sim/src/season.js';
import { GROUPS } from '../../forestbloom-sim/src/groups.js';
import { GROUP_PRESETS } from '../../forestbloom-sim/src/presets.js';
import { mergeTrees } from '../../forestbloom-sim/src/merge.js';

export const CFG = { ...CONFIG, boardSize: 6, chainMode: 'waves', presetSet: 'groups', scoring: 'd', snagRot: 2, seasonMode: 'multi', mutationChance: 0 };
export const TREES = Object.fromEntries(GROUP_PRESETS.map((g) => [g.name, g]));
export const GROUPS_OF = GROUPS.map((g) => [g, GROUP_PRESETS.filter((t) => t.tags[0] === g).map((t) => t.name)]);

const round = (n) => Math.round(n * 10) / 10;
const asTree = ([name, x, y, age]) => ({ name, x, y, age });
// Trees on a board, each [name, x, y, age], planted in the order of the list.
function stand(list) {
  const state = makeState(1, CFG);
  return { state, trees: list.map(([name, x, y, age]) => placeTree(state, structuredClone(TREES[name]), x, y, { age })) };
}

// Hero board: an Oak planted beside the Aspen wakes every tree joined to it.
const HERO = [['Rowan', 0, 0, 1], ['Oak', 1, 0, 10], ['Strangler Fig', 0, 1, 3], ['Aspen', 1, 1, 2], ['Birch', 0, 2, 1],
  ['Linden', 2, 2, 3], ['Maple', 3, 2, 5], ['Yew', 3, 1, 4], ['Cypress', 4, 1, 4]];

export function chain(at = [2, 1]) {
  const { state, trees } = stand(HERO);
  const vitality = placeStep(state, structuredClone(TREES.Oak), ...at);
  const planted = { name: 'Oak', x: at[0], y: at[1], age: 0 };
  const where = new Map(trees.map((t) => [t.id, t]));
  const log = state.chainLog;
  const acts = log.map((e) => {
    const t = where.get(e.listenerId) ?? planted;
    return { name: e.name, x: t.x, y: t.y, wave: e.wave, base: e.base, own: e.own, value: e.value,
      by: e.wakers.map((w) => log.indexOf(w)), targets: e.targets.map((p) => p.split(',').map(Number)) };
  });
  return { board: HERO.map(asTree), planted, acts, vitality: round(vitality) };
}

// A Fig beside an old Oak and a young Sequoia, four year ends. It holds the oldest, two years of its life each time.
export function strangle() {
  const list = [['Strangler Fig', 1, 1, 1], ['Oak', 2, 1, 6], ['Sequoia', 1, 2, 1]];
  const { state, trees: [fig, oak] } = stand(list);
  const acts = [];
  for (let year = 1; year <= 4; year++) {
    const from = state.chainLog.length, age = oak.age;
    endSeason(state);
    const e = state.chainLog.slice(from).find((x) => x.listenerId === fig.id);
    if (e) acts.push({ year, age, points: e.gained, life: lifeOf(state, oak), died: !oak.alive });
  }
  return { board: list.map(asTree), acts, soil: state.cells.get(key(2, 1)).soil };
}

export function onePerGroup() {
  const list = [['Maple', 1, 1, 3], ['Oak', 0, 0, 3], ['Hawthorn', 1, 0, 7], ['Yew', 2, 0, 5], ['Rowan', 0, 1, 2], ['Aspen', 2, 1, 4]];
  const { state, trees: [maple] } = stand(list);
  const rule = maple.genome.rules[0];
  const picked = selectTargets(state, maple, rule).map((c) => c.tree.genome.name);
  return { board: list.map(asTree), picked, each: rule.do[0].amount, total: picked.length * rule.do[0].amount };
}

// The two bodies a pair can give, before any number rolls.
export function children(a, b) {
  return [[a, b], [b, a]].map(([body, other]) => ({ body, other, genome: mergeTrees(TREES[body], TREES[other], ['birth']) }));
}

// Two grown neighbours, an old tree that cannot pay, and a Linden that forces a birth.
export function births() {
  const paid = (state, trees) => trees.map((t) => ({ name: t.genome.name, years: round(t.worn ?? 0), life: round(lifeOf(state, t)), age: t.age }));
  const yearEnd = (list) => {
    const { state, trees } = stand(list);
    endSeason(state);
    return { born: state.store.length, paid: paid(state, trees), age: trees[0].age };
  };
  const { state, trees } = stand([['Linden', 0, 0, 1], ['Birch', 1, 0, 0]]);
  state.answered = new Set();
  runWaves(state, [{ tree: trees[0], i: 0 }]);
  return {
    grown: yearEnd([['Oak', 0, 0, 6], ['Aspen', 1, 0, 5]]),
    tooOld: yearEnd([['Oak', 0, 0, 10], ['Aspen', 1, 0, 5]]),
    forced: { born: state.born.length, paid: paid(state, trees) },
  };
}
