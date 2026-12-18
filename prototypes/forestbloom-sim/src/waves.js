// Snapshot wave chain engine (design 2026-12-17 T4 to T7). Used when cfg.chainMode === 'waves'.
import { rootsOf } from './board.js';
import { covers } from './reach.js';
import { selectTargets, multiplier } from './rules.js';
import { killTree } from './season.js';
import { breed } from './breed.js';
import { startCooldown } from './boardbreed.js';

// T5 apply order: helpful first, kill and remove last.
const RANK = { add: 0, boost: 1, modify: 2, activate: 3, 'create child': 4, remove: 5 };
const rankOf = (step) => (step.verb === 'change' ? RANK[step.op] : RANK[step.verb]);
const dist = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

export function emit(state, type, source, affected, cell, origin = 'auto') {
  state.events.push({ origin, type, sourceId: source?.id ?? source ?? null, affectedId: affected?.id ?? affected ?? null, cell: { x: cell.x, y: cell.y } });
}

const awake = (t) => t.alive && !t.asleep;
const mature = (t, r) => !(r.when.mature > t.age);

// Does listener's rule reach cover the event cell? Roots: the cell touches the listener or one of its roots.
function hears(state, t, rule, cell) {
  if (rule.reach.roots) return [t, ...rootsOf(state, t)].some((u) => dist(u, cell) <= 1);
  return (cell.x === t.x && cell.y === t.y) || covers(rule.reach, cell.x - t.x, cell.y - t.y);
}

// Listeners for one event, gated by T6 once per event.
function listenersOf(state, ev) {
  const out = [];
  for (const t of state.trees) {
    if (!awake(t)) continue;
    const key = state.cfg.fireOnce ? `${t.id}` : `${t.id}|${ev.type}|${ev.sourceId}|${ev.affectedId}`; // fireOnce: SF-6, lab only
    if (state.answered.has(key)) continue;
    const rules = [];
    t.genome.rules.forEach((r, i) => {
      if (!mature(t, r)) return;
      if (ev.type === 'activate') {
        if (ev.affectedId === t.id && (r.when.every || r.when.on === 'activate')) rules.push(i);
      } else if (r.when.on === ev.type && !(ev.type === 'neighbor planted' && ev.sourceId === t.id) && hears(state, t, r, ev.cell)) rules.push(i);
    });
    if (!rules.length) continue;
    state.answered.add(key);
    for (const i of rules) out.push({ tree: t, i, event: ev.type, origin: ev.origin });
  }
  return out;
}

function addAmount(state, tree, step, cell) {
  const age = cell.tree?.age ?? 0;
  const amount = typeof step.amount !== 'object' ? step.amount
    : step.amount.read === 'seeds' ? (state.seeds ?? 0) * step.amount.times : age * step.amount.times;
  return step.to === 'soil' ? amount : amount * multiplier(state, tree);
}

export function runWaves(state, seeds) {
  const cfg = state.cfg;
  const pending = state.events;
  state.events = [];
  let fires = [...seeds.map((f) => ({ ...f, event: f.event ?? 'timer', origin: 'auto' })), ...pending.flatMap((ev) => listenersOf(state, ev))];
  if (cfg.fireOnce) for (const f of seeds) state.answered.add(`${f.tree.id}`); // a timer fire counts as its one fire
  let waves = 0, fizzles = 0;
  while (fires.length) {
    if (waves >= cfg.waveCap) { state.stats.waveCapHits++; break; }
    waves++;
    // Collect against the unmutated board: this is the wave snapshot.
    const planned = [];
    for (const f of fires) {
      const { tree, i } = f;
      if (!awake(tree)) continue;
      const rule = tree.genome.rules[i];
      const targets = selectTargets(state, tree, rule);
      const entry = { season: state.season, wave: waves, listenerId: tree.id, name: tree.genome.name, rule: i, event: f.event, origin: f.origin,
        targets: targets.map((c) => `${c.x},${c.y}`), fizzled: [], gained: 0 };
      state.chainLog.push(entry);
      tree.fires++;
      for (const cell of targets) for (const step of rule.do) {
        if (step.verb === 'boost' || step.verb === 'modify') continue; // auras: read by multiplier and effectiveN
        planned.push({ tree, step, cell, entry, lockedId: cell.tree?.id ?? null, snag: cell.snag,
          amount: step.verb === 'add' ? addAmount(state, tree, step, cell) : 0 });
      }
    }
    planned.sort((a, b) => rankOf(a.step) - rankOf(b.step) || a.tree.order - b.tree.order || a.cell.y - b.cell.y || a.cell.x - b.cell.x);
    // Apply with T4 locked targets.
    for (const p of planned) {
      const { tree, step, cell, entry } = p;
      const valid = p.lockedId !== null ? cell.tree?.id === p.lockedId && cell.tree.alive : cell.snag && cell.snag === p.snag;
      const needsTarget = !(step.verb === 'add' && step.to === 'soil');
      const noTree = step.verb === 'change' && step.op === 'create child' && !cell.tree; // bred deadwood SELECT + create child // T4: soil adds need only the cell
      if ((needsTarget && !valid) || noTree) { entry.fizzled.push(`${cell.x},${cell.y}`); fizzles++; state.stats.fizzles++; continue; }
      if (step.verb === 'add') {
        if (step.to === 'soil') cell.soil += p.amount;
        else {
          state.vitality += p.amount; entry.gained += p.amount;
          if (entry.origin === 'player') state.stats.gainPlayer += p.amount; else state.stats.gainAuto += p.amount;
        }
      } else if (step.verb === 'activate') {
        if (cell.tree !== tree) emit(state, 'activate', tree, cell.tree, cell, entry.origin);
      } else if (step.op === 'remove') {
        if (cell.tree) { const dead = cell.tree; killTree(state, dead, 'removed'); emit(state, 'death', dead, tree, cell, entry.origin); }
        else { const from = cell.snag.fromId ?? null; cell.snag = null; emit(state, 'remove', from, tree, cell, entry.origin); }
      } else if (step.op === 'create child') {
        if (tree.alive) {
          const target = cell.tree;
          state.born.push({ child: breed(tree.genome, target.genome, state.rng, cfg), parent: tree, partner: target });
          for (const t of [tree, target]) { t.genome.lifespan -= 1; startCooldown(t); }
          emit(state, 'birth', tree, target, cell, entry.origin);
        }
      }
    }
    const events = state.events;
    state.events = [];
    fires = events.flatMap((ev) => listenersOf(state, ev));
  }
  state.stats.maxWaves = Math.max(state.stats.maxWaves ?? 0, waves);
  return { waves, fizzles };
}
