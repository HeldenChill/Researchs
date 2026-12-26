// Snapshot wave chain engine (design 2026-12-17 T4 to T7). Used when cfg.chainMode === 'waves'.
import { rootsOf } from './board.js';
import { covers, reachCells, reaches } from './reach.js';
import { selectTargets, multiplier } from './rules.js';
import { killTree, mayBreed, payBirth, takeYears } from './season.js';
import { breedRuleOf } from './groups.js';
import { clearsAndBears, clearsAndWakes, isHub } from './merge.js';
import { breedTrees } from './breed.js';
import { hubPair, startCooldown } from './boardbreed.js';
import { isV1, isSoilStep, applySoil, chargeRun } from './soil.js';
import { distribute } from './distribution.js';
import { echoes, groundAt, groundParts, linkOf, standsOn, yearsFor } from './ground.js';

// T5 apply order: helpful first, kill and remove last.
const RANK = { add: 0, transfer: 0.3, convert: 0.6, boost: 1, modify: 2, activate: 3, 'create child': 4, remove: 5 };
const rankOf = (step) => (step.verb === 'change' ? RANK[step.op] : step.to === 'lifespan' ? RANK.remove : RANK[step.verb]);
const dist = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

// toll: years a woken tree pays after it has acted (L16).
export function emit(state, type, source, affected, cell, origin = 'auto', by = null, toll = 0) {
  state.events.push({ by, origin, toll, type, sourceId: source?.id ?? source ?? null, affectedId: affected?.id ?? affected ?? null, cell: { x: cell.x, y: cell.y } });
  // Warm: what is planted there wakes at once, woken by nobody.
  if (type === 'neighbor planted' && standsOn(state, source, 'warm')) emit(state, 'activate', source, source, cell, origin);
  // Seedbed: whatever dies there leaves an exact copy as a seed, free. That is a birth, by the same cause.
  if (type === 'death' && groundAt(state, cell.x, cell.y) === 'seedbed') {
    state.born.push({ child: structuredClone(source.genome), parent: source, partner: null, from: 'seedbed' });
    emit(state, 'birth', source, null, cell, origin, by);
  }
}

const awake = (t) => t.alive && !t.asleep;
const oldest = (cells) => cells.filter((c) => c.tree).sort((a, b) => b.tree.age - a.tree.age || a.tree.order - b.tree.order)[0];
const mature = (t, r) => !(r.when.mature > t.age);

// Does listener's rule reach cover the event cell? Roots (owner 2026-12-19): hears only beside itself, acts on the whole network.
function hears(state, t, rule, cell) {
  if (rule.reach.roots) return dist(t, cell) <= 1;
  return (cell.x === t.x && cell.y === t.y) || covers(rule.reach, cell.x - t.x, cell.y - t.y);
}

// The same through a Burrow: what happens on the other end is heard beside the tree. Gives the cell the tree stands on, or undefined.
function hearsFar(state, t, rule, cell) {
  const far = linkOf(state, t.x, t.y);
  if (!far || far.x !== cell.x || far.y !== cell.y) return undefined;
  return rule.reach.roots || reaches(state, rule.reach, t, cell) ? state.cells.get(`${t.x},${t.y}`) : undefined;
}

// Listeners for one event, gated by T6 once per event.
function listenersOf(state, ev) {
  const out = [];
  let joined = false; // a tree already due takes this caller too
  const echo = echoes(state, ev);
  for (const t of state.trees) {
    if (!awake(t)) continue;
    const key = once(state) ? `${t.id}` : `${t.id}|${ev.type}|${ev.sourceId}|${ev.affectedId}`; // fireOnce: SF-6, lab only
    const rules = [];
    let far; // heard only because of this ground: Burrow or Echo
    t.genome.rules.forEach((r, i) => {
      if (!mature(t, r)) return;
      if (ev.type === 'activate') {
        if (ev.affectedId === t.id && (r.when.every || r.when.on === 'activate' || (state.cfg.hubWakes && isHub(r) && hubPair(state, t)))) rules.push(i);
      } else if (r.when.on === ev.type && !(ev.type === 'neighbor planted' && ev.sourceId === t.id) && (hears(state, t, r, ev.cell) || (far = hearsFar(state, t, r, ev.cell) ?? echo))) rules.push(i);
    });
    if (!rules.length) continue;
    if (state.answered.has(key)) {
      // SF-6: a tree already due this wave counts each extra caller as one more waker.
      const due = once(state) && state.waveDue?.get(t.id);
      if (due && ev.by && !due.wakers.includes(ev.by)) due.wakers.push(ev.by);
      if (due) due.toll = Math.max(due.toll ?? 0, ev.toll); // woken twice at once: acts once, pays once
      if (due) joined = true;
      continue;
    }
    state.answered.add(key);
    if (far) state.onFar?.(far); // the page shows it, nothing else reads it
    for (const i of rules) { const f = { tree: t, i, event: ev.type, origin: ev.origin, wakers: ev.by ? [ev.by] : [], toll: ev.toll }; out.push(f); state.waveDue?.set(t.id, f); }
  }
  state.onEvent?.(ev, out.length > 0 || joined, out); // experiments count events here, the page reads who answered; nothing else reads it
  return out;
}

function rawAmount(state, step, cell) {
  const age = yearsFor(cell);
  return typeof step.amount !== 'object' ? step.amount
    : step.amount.read === 'seeds' ? (state.seeds ?? 0) * step.amount.times : age * step.amount.times;
}
function addAmount(state, tree, step, cell) {
  const amount = rawAmount(state, step, cell);
  return isSoilStep(step) ? amount : amount * multiplier(state, tree);
}

// D (SF-6 to SF-8) also needs each tree to fire once per run.
const once = (state) => state.cfg.fireOnce || state.cfg.scoring === 'd';

// Scores one run when cfg.scoring is not 'today' (owner 2026-12-19). A fire's base = its points without its multiplier.
// cs1: one planting = one reaction, every other root fire = its own; reaction = all base x (1 + all boosts).
// d:   from the last wave back, value = (base + absorbed) x own x m, split equally between its m wakers; roots score.
function scoreRun(state, run, scoring) {
  const credit = (e, v) => {
    state.vitality += v;
    if (e.origin === 'player') state.stats.gainPlayer += v; else state.stats.gainAuto += v;
    const by = (state.stats.rootBy ??= {}); by[e.name] = (by[e.name] ?? 0) + v;
  };
  const inRun = new Set(run);
  if (scoring === 'cs1') {
    const groups = new Map();
    for (const e of run) {
      const up = e.wakers.find((w) => inRun.has(w));
      e.root = up ? up.root : e.origin === 'player' ? 'plant' : e;
      const r = groups.get(e.root) ?? groups.set(e.root, { first: e, P: 0, B: 1 }).get(e.root);
      r.P += e.base; r.B += e.own - 1;
    }
    for (const r of groups.values()) credit(r.first, r.P * r.B);
    return;
  }
  const absorbed = new Map(run.map((e) => [e, 0]));
  for (const e of [...run].reverse()) { // run is in wave order, so reversed = last wave first
    const w = e.wakers.filter((x) => inRun.has(x)), m = Math.max(1, w.length);
    const value = (e.base + absorbed.get(e)) * e.own * m;
    e.absorbed = absorbed.get(e); e.value = value;
    if (!w.length) credit(e, value);
    for (const x of w) absorbed.set(x, absorbed.get(x) + value / m);
  }
}

export function runWaves(state, seeds) {
  const cfg = state.cfg;
  const pending = state.events;
  state.events = [];
  const scoring = cfg.scoring ?? 'today', run = [];
  const startV = state.vitality;
  state.waveDue = new Map();
  let fires = [...seeds.map((f) => ({ ...f, event: f.event ?? 'timer', origin: 'auto' })), ...pending.flatMap((ev) => listenersOf(state, ev))];
  if (once(state)) for (const f of seeds) state.answered.add(`${f.tree.id}`); // a timer fire counts as its one fire
  let waves = 0, fizzles = 0;
  while (fires.length) {
    if (waves >= cfg.waveCap) { state.stats.waveCapHits++; break; }
    waves++;
    // Collect against the unmutated board: this is the wave snapshot.
    const planned = [], debts = [], callers = new Map(); // L20: entry of a clearing tree -> the living in its reach, called when it clears
    const bearers = new Map(); // L21: entry of a clearing tree -> itself and the dead trees it cleared
    // Twin: the job is done twice in the same wave, for the same callers, and paid once.
    for (const f of fires.flatMap((f) => (standsOn(state, f.tree, 'twin') ? [f, { ...f, toll: 0 }] : [f]))) {
      const { tree, i } = f;
      if (!awake(tree)) continue;
      const rule = tree.genome.rules[i];
      const hub = isHub(rule); // only with the switch hubWakes does a hub get here
      const targets = hub ? [] : selectTargets(state, tree, rule);
      const entry = { season: state.season, wave: waves, listenerId: tree.id, name: tree.genome.name, rule: i, event: f.event, origin: f.origin,
        targets: targets.map((c) => `${c.x},${c.y}`), fizzled: [], gained: 0, base: 0, own: multiplier(state, tree), wakers: f.wakers ?? [] };
      if (isV1(state)) { entry.cell = `${tree.x},${tree.y}`; entry.soil = []; entry.mcUsed = state.cells.get(entry.cell).mc; }
      const land = groundParts(state, tree); if (land.length) entry.ground = land; // as it is now, a Well can grow later in this chain
      state.chainLog.push(entry); run.push(entry);
      tree.fires++;
      if (f.toll) debts.push({ tree, years: f.toll, entry });
      if (hub) planned.push({ tree, step: rule.do.find((d) => d.op === 'create child'), cell: state.cells.get(`${tree.x},${tree.y}`), entry, hub, lockedId: tree.id });
      const calls = clearsAndWakes(rule);
      if (calls) callers.set(entry, reachCells(state, tree.x, tree.y, rule.reach).map((c) => c.tree).filter((t) => t && t !== tree));
      const bears = clearsAndBears(rule);
      if (bears) bearers.set(entry, { tree, dead: [] });
      const price = rule.do.some((d) => d.verb === 'activate') ? rule.do.find((d) => d.to === 'lifespan') : undefined; // L16: goes with the waking
      // A shared transfer competes for stock once, after deposits and before conversion.
      for (const step of rule.do) if (step.verb === 'transfer' && step.distribution && isV1(state)) {
        planned.push({ tree, step, cell: state.cells.get(entry.cell), destinations: targets, entry });
      }
      const mate = breedRuleOf(cfg) === 'merge' && rule.do.some((d) => d.op === 'create child') ? oldest(targets.filter((c) => c.tree && mayBreed(state, c.tree))) : undefined; // L18, L19
      for (const cell of targets) for (const step of rule.do) {
        if (mate && step.op === 'create child' && cell !== mate) continue;
        if (calls && step.verb === 'activate') continue; // the dead do not wake
        if (bears && step.op === 'create child') continue; // L21: after it has cleared
        if (step.verb === 'transfer' && step.distribution && isV1(state)) continue;
        if (step.verb === 'boost' || step.verb === 'modify' || step === price) continue; // auras: read by multiplier and effectiveN
        planned.push({ tree, step, cell, entry, lockedId: cell.tree?.id ?? null, snag: cell.snag,
          amount: step.verb === 'add' || isSoilStep(step) ? addAmount(state, tree, step, cell) : 0, toll: step.verb === 'activate' && price ? -price.amount : 0,
          raw: step.verb === 'add' ? rawAmount(state, step, cell) : 0 });
      }
    }
    planned.sort((a, b) => rankOf(a.step) - rankOf(b.step) || a.tree.order - b.tree.order || a.cell.y - b.cell.y || a.cell.x - b.cell.x);
    // Apply with T4 locked targets.
    for (const p of planned) {
      if (p.destinations) { distribute(state, p, planned); continue; }
      const { tree, step, cell, entry } = p;
      const valid = p.lockedId !== null ? cell.tree?.id === p.lockedId && cell.tree.alive : cell.snag && cell.snag === p.snag;
      const needsTarget = !isSoilStep(step);
      const noTree = (step.op === 'create child' || step.to === 'lifespan') && !cell.tree; // bred deadwood SELECT + create child // T4: soil adds need only the cell
      if ((needsTarget && !valid) || noTree) { entry.fizzled.push(`${cell.x},${cell.y}`); fizzles++; state.stats.fizzles++; continue; }
      const kill = () => { const dead = cell.tree; entry.kills = (entry.kills ?? 0) + 1; killTree(state, dead, 'removed'); emit(state, 'death', dead, tree, cell, entry.origin, entry); };
      if (isSoilStep(step)) {
        if (isV1(state)) entry.soil.push(applySoil(state, tree, step, cell, p.amount));
        else if (step.to === 'soil') cell.soil += p.amount; // scalar control: the v1 words do nothing
      } else if (step.to === 'lifespan') {
        if (takeYears(state, cell.tree, -step.amount)) kill();
      } else if (step.verb === 'add') {
        entry.gained += p.amount;
        entry.base += isV1(state) ? p.raw : p.amount / entry.own; // v1: own can be 0, so base is never rebuilt by division
        if (scoring === 'today') { state.vitality += p.amount; if (entry.origin === 'player') state.stats.gainPlayer += p.amount; else state.stats.gainAuto += p.amount; }
      } else if (step.verb === 'activate') {
        if (cell.tree !== tree) emit(state, 'activate', tree, cell.tree, cell, entry.origin, entry, p.toll);
      } else if (step.op === 'remove') {
        if (cell.tree) kill();
        else { const from = cell.snag.fromId ?? null; bearers.get(entry)?.dead.push({ ...cell.snag, cell }); cell.snag = null; emit(state, 'remove', from, tree, cell, entry.origin, entry);
          const living = callers.get(entry);
          if (living) { entry.raised = living.length; for (const t of living) emit(state, 'activate', tree, t, t, entry.origin, entry); callers.delete(entry); } // once, however many it clears
        }
      } else if (p.hub) {
        const pair = hubPair(state, tree); // another hub may have taken one of them in this wave
        if (!pair) { entry.fizzled.push(`${cell.x},${cell.y}`); fizzles++; state.stats.fizzles++; continue; }
        const [parent, partner] = pair;
        entry.targets = pair.map((t) => `${t.x},${t.y}`);
        state.born.push({ child: breedTrees(state, parent, partner), parent, partner });
        for (const t of pair) { payBirth(state, t, true); startCooldown(t); }
        emit(state, 'birth', parent, partner, parent, entry.origin, entry);
      } else if (step.op === 'create child') {
        const target = cell.tree;
        if (tree.alive && ![tree, target].every((t) => mayBreed(state, t))) { entry.fizzled.push(`${cell.x},${cell.y}`); fizzles++; state.stats.fizzles++; } // L19
        else if (tree.alive) {
          state.born.push({ child: breedTrees(state, tree, target), parent: tree, partner: target });
          for (const t of [tree, target]) { payBirth(state, t, true); startCooldown(t); }
          emit(state, 'birth', tree, target, cell, entry.origin, entry);
        }
      }
    }
    for (const [entry, { tree, dead }] of bearers) if (dead.length) { // L21
      entry.brought = null;
      if (!tree.alive || !mayBreed(state, tree)) continue;
      const best = dead.reduce((a, b) => (b.lived > a.lived ? b : a));
      entry.brought = structuredClone(best.genome);
      state.born.push({ child: entry.brought, parent: tree, partner: null });
      payBirth(state, tree, true); startCooldown(tree);
      emit(state, 'birth', tree, best.fromId, best.cell, entry.origin, entry);
    }
    // L16: woken trees that acted pay now. Without a year left they die in the chain, and their own act is the cause.
    for (const { tree, years, entry } of debts) if (tree.alive) {
      entry.toll = years;
      if (!takeYears(state, tree, years)) continue;
      entry.died = true;
      killTree(state, tree, 'removed');
      emit(state, 'death', tree, null, tree, entry.origin, entry);
    }
    const events = state.events;
    state.events = [];
    state.waveDue = new Map();
    fires = events.flatMap((ev) => listenersOf(state, ev));
  }
  if (scoring !== 'today') scoreRun(state, run, scoring);
  if (isV1(state)) chargeRun(state, run);
  state.stats.maxRun = Math.max(state.stats.maxRun ?? 0, state.vitality - startV);
  state.stats.maxWaves = Math.max(state.stats.maxWaves ?? 0, waves);
  return { waves, fizzles };
}
