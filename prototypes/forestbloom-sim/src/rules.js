// Rule pieces: timers, multiplier, targets, fire.
import { rootsOf } from './board.js';
import { reachCells, reaches } from './reach.js';
import { killTree, mayBreed, takeYears } from './season.js';
import { breedTrees } from './breed.js';
import { startCooldown } from './boardbreed.js';
import { isV1, soilMult } from './soil.js';
import { groundBoost, groupsOf, GROUPS, standsOn } from './ground.js';

// `every` plus all `modify timer` from living `always` trees whose range holds this tree; minimum 1.
export function effectiveN(state, tree, i) {
  let n = tree.genome.rules[i].when.every;
  for (const { src, step } of auras(state, tree)) if (step.verb === 'modify' && step.what === 'timer') n += step.by;
  if (standsOn(state, tree, 'sunny')) n -= 1;
  return Math.max(1, n);
}

// Always-rule steps that reach `tree` (range only; always rules with roots reach do not occur in presets).
function* auras(state, tree) {
  for (const src of state.trees) {
    if (src === tree) continue;
    for (const r of src.genome.rules) {
      if (!r.when.always) continue;
      const aura = r.reach.roots ? { range: 1 } : r.reach; // roots aura: range 1, as before shapes
      if (!reaches(state, aura, src, tree)) continue;
      if (r.filter && !r.filter.tags.some((t) => groupsOf(state, tree).includes(t))) continue;
      for (const step of r.do) yield { src, step };
    }
  }
}
export { auras };

export function multiplier(state, tree) {
  const cell = state.cells.get(`${tree.x},${tree.y}`);
  let m = isV1(state) ? soilMult(cell) : 1; // v1: M0 holds the neutral 1, so it replaces both the 1 and the soil term
  for (const { src, step } of auras(state, tree)) if (step.verb === 'boost') m += step.amount * (standsOn(state, src, 'twin') ? 2 : 1);
  return m + groundBoost(state, tree) + (isV1(state) ? 0 : state.cfg.soilBonus * cell.soil) + state.cfg.graftBonus * (tree.level ?? 0);
}

// Target cells. kind 'cells' without tags keeps every cell in reach, empty ones too. A `deadwood` filter matches snags only; any other filter, or none, matches living trees only.
export function selectTargets(state, tree, rule) {
  const cells = rule.reach.roots
    ? rootsOf(state, tree).map((t) => state.cells.get(`${t.x},${t.y}`))
    : reachCells(state, tree.x, tree.y, rule.reach);
  const tags = rule.filter?.tags;
  let out = rule.kind === 'cells' && !tags ? cells : tags?.includes('deadwood')
    ? cells.filter((c) => c.snag && c.snag.tags.some((t) => tags.includes(t)))
    : cells.filter((c) => c.tree && (!tags || groupsOf(state, c.tree).some((t) => tags.includes(t))));
  if (rule.pick === 'per group') { // FBW-25 one per group: the oldest tree of each group, ties by lower order
    const top = new Map();
    for (const { tree: t } of out) {
      const best = t && top.get(t.genome.tags[0]);
      if (t && !standsOn(state, t, 'wild') && (!best || t.age > best.age || (t.age === best.age && t.order < best.order))) top.set(t.genome.tags[0], t);
    }
    // Then each tree on Wild fills one empty group, its own first. The oldest chooses first.
    for (const { tree: t } of out.filter((c) => c.tree && standsOn(state, c.tree, 'wild')).sort((a, b) => b.tree.age - a.tree.age || a.tree.order - b.tree.order)) {
      const group = [t.genome.tags[0], ...GROUPS].find((g) => !top.has(g));
      if (group) top.set(group, t);
    }
    const keep = new Set(top.values());
    out = out.filter((c) => keep.has(c.tree));
  }
  const forced = rule.do.some((d) => d.verb === 'change' && d.op === 'create child');
  if (forced && typeof rule.pick === 'number') {
    // FBG-14 forced breed: oldest neighbours first, ties by lower order. L19: those too old to breed come last.
    // TG-6: only living trees can be bred; a deadwood filter leaves snag cells, which have no tree.
    out = out.filter((c) => c.tree).sort((a, b) => mayBreed(state, b.tree) - mayBreed(state, a.tree) || b.tree.age - a.tree.age || a.tree.order - b.tree.order).slice(0, rule.pick);
  } else if (typeof rule.pick === 'number' && rule.by === 'oldest') { // a dead tree counts the years it lived
    const age = (c) => c.tree?.age ?? c.snag?.lived ?? 0;
    out = [...out].sort((a, b) => age(b) - age(a) || (a.tree?.order ?? 0) - (b.tree?.order ?? 0)).slice(0, rule.pick);
  } else if (typeof rule.pick === 'number' && out.length > rule.pick) {
    const keep = new Set(state.rng.shuffle(out).slice(0, rule.pick));
    out = out.filter((c) => keep.has(c));
  }
  return out;
}

export function fire(state, tree, i, queue) {
  const rule = tree.genome.rules[i];
  const targets = selectTargets(state, tree, rule);
  const before = state.vitality;
  const toQueue = [];
  for (const cell of targets) {
    const target = cell.tree;
    const age = target?.age ?? 0;
    for (const step of rule.do) {
      if (step.verb === 'add') {
        const amount = typeof step.amount !== 'object' ? step.amount
          : step.amount.read === 'seeds' ? (state.seeds ?? 0) * step.amount.times : age * step.amount.times;
        if (step.to === 'soil') cell.soil += amount;
        else if (step.to === 'lifespan') { if (target?.alive && takeYears(state, target, -step.amount)) killTree(state, target, 'removed'); }
        else if (step.to !== 'potential') state.vitality += amount * multiplier(state, tree);
      } else if (step.verb === 'activate') {
        // FBG-13 natural stop: a tree answers each caller once per season.
        if (target && target !== tree && target.alive && target.fires < state.cfg.fireCap && !target.calledBy.has(tree.id)) {
          target.calledBy.add(tree.id);
          target.genome.rules.forEach((r, j) => { if (r.when.every && !(r.when.mature > target.age)) toQueue.push({ tree: target, i: j }); });
        }
      } else if (step.verb === 'change' && step.op === 'remove') {
        if (cell.tree) killTree(state, cell.tree, 'removed');
        else cell.snag = null;
      } else if (step.verb === 'change' && step.op === 'create child') {
        // FBG-14: forced breed ignores readiness; both lose 1 lifespan and start cooldown.
        if (target && target.alive && tree.alive) {
          state.born.push({ child: breedTrees(state, tree, target), parent: tree, partner: target });
          for (const t of [tree, target]) { t.worn = (t.worn ?? 0) + 1; startCooldown(t); }
        }
      }
    }
  }
  toQueue.sort((a, b) => a.tree.order - b.tree.order);
  queue.push(...toQueue);
  tree.fires++;
  state.log.push({ season: state.season, tree: tree.genome.name, id: tree.id, fire: tree.fires,
    targets: targets.map((c) => `${c.x},${c.y}`), vitality: state.vitality, gained: state.vitality - before });
}
