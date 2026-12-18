// Combo lab engine: runs the simulator's own wave engine and records what happened.
// Shape D (SF-6 to SF-8, 2026-12-19): values flow back to wakers; CS-1 (all points x (1 + all boosts)) kept for comparison.
// The simulator is not changed: points and boosts are read from its log while it runs.
// @ts-ignore plain JS modules from the simulator
import { makeState, placeTree, canPlace } from '../../../forestbloom-sim/src/board.js';
// @ts-ignore
import { cloneState } from '../../../forestbloom-sim/src/agent.js';
// @ts-ignore
import { runWaves, emit } from '../../../forestbloom-sim/src/waves.js';
// @ts-ignore
import { multiplier, auras } from '../../../forestbloom-sim/src/rules.js';
// @ts-ignore
import { covers } from '../../../forestbloom-sim/src/reach.js';
// @ts-ignore
import { tickTimers, ageAndBlight, lifeOf } from '../../../forestbloom-sim/src/season.js';
// @ts-ignore
import { boardBreed } from '../../../forestbloom-sim/src/boardbreed.js';
// @ts-ignore
import { startSeason, endSeason, play, nextCost, availableSeeds } from '../../../forestbloom-sim/src/economy.js';
// @ts-ignore
import { BOTS } from '../../../forestbloom-sim/src/bots.js';
// @ts-ignore
import { ECONOMY_CFG } from '../../../forestbloom-sim/src/economy-run.js';
import { scoreD } from './scored';

export const SIZE = 8;
const CFG = { ...ECONOMY_CFG, boardSize: SIZE, lifeScale: 2 };

export interface CellView { x: number; y: number; soil: number; tree: null | { id: number; name: string; age: number; life: number }; snag: null | 'snag' | 'blight' }
export type Snap = CellView[];
export interface Fire {
  id: number; name: string; x: number; y: number; step: number; event: string; parent: number; reaction: number;
  targets: { x: number; y: number }[]; points: number; pointsText: string; soil: number; soilBoost: number; birch: number; boost: number;
  totalPoints: number; totalMult: number; does: string;
  wakers: number[]; m: number; mult: number; value: number; absorbed: number;
}
export interface Reaction { cause: string; points: number; mult: number; vitality: number; d: number }
export interface Stage { from: Snap; to: Snap; fires: number[]; note?: string }
export interface Script { origin?: { x: number; y: number }; title: string; stages: Stage[]; fires: Fire[]; reactions: Reaction[]; vitality: number; d: number; today: number; steps: number }

export function newBoard(seed = 1, once = true): any {
  const s = makeState(seed, { ...CFG, fireOnce: once });
  s.pool.find((g: any) => g.name === 'Yew').rules[0].reach = { range: 2, shape: 'cross' }; // owner pick, not yet in the simulator
  startSeason(s);
  return s;
}
export const genome = (state: any, name: string) => structuredClone(state.pool.find((g: any) => g.name === name));
export const clone = cloneState;
export const free = canPlace;
export const cellAt = (state: any, x: number, y: number) => state.cells.get(`${x},${y}`);

export function snap(state: any): Snap {
  return [...state.cells.values()].map((c: any) => ({ x: c.x, y: c.y, soil: c.soil,
    tree: c.tree ? { id: c.tree.id, name: c.tree.genome.name, age: c.tree.age, life: lifeOf(state, c.tree) } : null,
    snag: c.snag ? (c.snag.blight ? 'blight' : 'snag') : null }));
}

const short = (n: string) => n.replace('Strangler ', '');

// Runs one wave chain and appends its fires, stages and reactions to the script.
function record(state: any, script: Script, run: () => void, plantCause: string | null) {
  const raw: { entry: any; own: number; at: Snap; fire: Fire; rule: any }[] = [];
  const base = script.fires.length;
  const snaps: Snap[] = [];
  let heard: any[] = [], buf = state.events, wave = 0;
  const used = new Set<string>();
  // runWaves swaps state.events once per wave: the array swapped out holds the events the next wave answers.
  Object.defineProperty(state, 'events', { configurable: true, enumerable: true, get: () => buf, set: (a) => { heard = buf; buf = a; } });
  const log: any[] = [];
  log.push = (entry: any) => {
    const tree = state.trees.find((t: any) => t.id === entry.listenerId);
    const rule = tree.genome.rules[entry.rule];
    if (entry.wave !== wave) { wave = entry.wave; snaps.push(snap(state)); }
    const cell = cellAt(state, tree.x, tree.y);
    let parent = -1, reaction = -1;
    const wakers: number[] = [];
    if (entry.event !== 'timer') {
      const i = heard.findIndex((ev, n) => ev.type === entry.event && !used.has(`${wave}|${n}|${tree.id}|${entry.rule}`)
        && (ev.type === 'activate' ? ev.affectedId === tree.id
          : rule.reach.roots ? Math.max(Math.abs(ev.cell.x - tree.x), Math.abs(ev.cell.y - tree.y)) <= 1 : (ev.cell.x === tree.x && ev.cell.y === tree.y) || covers(rule.reach, ev.cell.x - tree.x, ev.cell.y - tree.y)));
      const ev = heard[i];
      used.add(`${wave}|${i}|${tree.id}|${entry.rule}`);
      const by = ev && (ev.type === 'activate' || ev.type === 'birth' ? ev.sourceId : ev.affectedId);
      if (ev && wave > 1) for (let n = raw.length - 1; n >= 0; n--)
        if (raw[n].entry.wave === wave - 1 && raw[n].entry.listenerId === by && raw[n].entry.targets.includes(`${ev.cell.x},${ev.cell.y}`)) { parent = base + n; break; }
      // SF-6: every tree of the last wave that sent this tree a matching event is a waker (m = their count).
      if (wave > 1) heard.forEach((e) => {
        if (e.type !== entry.event || !(e.type === 'activate' ? e.affectedId === tree.id
          : rule.reach.roots ? Math.max(Math.abs(e.cell.x - tree.x), Math.abs(e.cell.y - tree.y)) <= 1 : (e.cell.x === tree.x && e.cell.y === tree.y) || covers(rule.reach, e.cell.x - tree.x, e.cell.y - tree.y))) return;
        const who = e.type === 'activate' || e.type === 'birth' ? e.sourceId : e.affectedId;
        for (let n = raw.length - 1; n >= 0; n--)
          if (raw[n].entry.wave === wave - 1 && raw[n].entry.listenerId === who && raw[n].entry.targets.includes(`${e.cell.x},${e.cell.y}`)) {
            if (!wakers.some((w) => script.fires[w].id === who)) wakers.push(base + n);
            break;
          }
      });
    }
    if (parent >= 0) reaction = script.fires[parent].reaction;
    else if (plantCause && script.reactions.length) reaction = 0; // one planting = one shared reaction
    else reaction = script.reactions.push({ cause: plantCause ?? (entry.event === 'timer' ? `${short(tree.genome.name)}'s timer` : `A death, heard by ${short(tree.genome.name)}`), points: 0, mult: 1, vitality: 0, d: 0 }) - 1;
    const boosts = [...auras(state, tree)].filter((a: any) => a.step.verb === 'boost');
    const birch = boosts.reduce((a: number, b: any) => a + b.step.amount, 0);
    const fire: Fire = { id: tree.id, name: short(tree.genome.name), x: tree.x, y: tree.y, step: wave, event: entry.event, parent, reaction,
      targets: entry.targets.map((k: string) => { const [x, y] = k.split(',').map(Number); return { x, y }; }),
      points: 0, pointsText: '', soil: cell.soil, soilBoost: cell.soil * state.cfg.soilBonus, birch, boost: cell.soil * state.cfg.soilBonus + birch, totalPoints: 0, totalMult: 1, does: '', wakers, m: Math.max(1, wakers.length), mult: 1, value: 0, absorbed: 0 };
    script.fires.push(fire);
    const own = multiplier(state, tree);
    fire.mult = own;
    raw.push({ entry, own, at: snaps[snaps.length - 1], fire, rule });
    return Array.prototype.push.call(log, entry);
  };
  state.chainLog = log;
  run();
  Object.defineProperty(state, 'events', { configurable: true, enumerable: true, writable: true, value: [] });
  state.chainLog = [];
  snaps.push(snap(state));

  for (const { entry, own, at, fire, rule } of raw) {
    fire.points = Math.round((entry.gained / own) * 1e6) / 1e6; // remove the simulator's per-tree multiplier
    const hits = fire.targets.filter((t) => !entry.fizzled.includes(`${t.x},${t.y}`));
    const add = rule.do.find((d: any) => d.verb === 'add');
    const has = (op: string) => rule.do.some((d: any) => d.op === op || d.verb === op);
    if (add?.to === 'soil') fire.does = `adds 1 soil under ${hits.length} tree${hits.length === 1 ? '' : 's'}`;
    else if (add && typeof add.amount === 'object') { const ages = hits.map((t) => at.find((c) => c.x === t.x && c.y === t.y)!.tree!.age); fire.pointsText = ages.map((a) => `${add.amount.times} × age ${a}`).join(' + '); fire.does = hits.length ? 'kills a neighbour' : 'finds nobody to kill'; }
    else if (add) { fire.pointsText = `${add.amount} × ${hits.length}`; fire.does = has('remove') ? `clears ${hits.length} snag${hits.length === 1 ? '' : 's'}` : `counts ${hits.length} tree${hits.length === 1 ? '' : 's'}`; }
    else if (has('activate')) fire.does = `wakes ${hits.length} tree${hits.length === 1 ? '' : 's'}`;
    else if (has('create child')) fire.does = hits.length ? 'makes a seed' : 'finds no partner';
    if (!fire.points) fire.pointsText = '';
    const r = script.reactions[fire.reaction];
    r.points += fire.points; r.mult += fire.boost; r.vitality = r.points * r.mult;
    fire.totalPoints = r.points; fire.totalMult = r.mult;
  }
  script.reactions.forEach((r, k) => {
    const idx = script.fires.map((f, i) => (f.reaction === k ? i : -1)).filter((i) => i >= 0);
    const at = new Map(idx.map((i, j) => [i, j]));
    const out = scoreD(idx.map((i) => { const f = script.fires[i]; return { step: f.step, points: f.points, mult: f.mult, wakers: f.wakers.filter((w) => at.has(w)).map((w) => at.get(w)!) }; }));
    idx.forEach((i, j) => { script.fires[i].value = out.value[j]; script.fires[i].absorbed = out.absorbed[j]; });
    r.d = out.total;
  });
  for (let w = 1; w < snaps.length; w++) script.stages.push({ from: snaps[w - 1], to: snaps[w], fires: raw.map((r, i) => (r.entry.wave === w ? base + i : -1)).filter((i) => i >= 0) });
  script.steps = Math.max(script.steps, snaps.length - 1);
}

const blank = (title: string): Script => ({ title, stages: [], fires: [], reactions: [], vitality: 0, d: 0, today: 0, steps: 0 });
const close = (script: Script, state: any, start: number) => { script.vitality = script.reactions.reduce((a, r) => a + r.vitality, 0); script.d = script.reactions.reduce((a, r) => a + r.d, 0); script.today = state.vitality - start; state.born = []; return script; };

// Plant one tree. Everything it sets off is one reaction.
export function plant(state: any, name: string, x: number, y: number): Script {
  const script = blank(`You plant ${short(name)}`), start = state.vitality, from = snap(state);
  script.origin = { x, y };
  const tree = placeTree(state, genome(state, name), x, y);
  script.stages.push({ from, to: snap(state), fires: [], note: 'plant' });
  state.answered = new Set();
  emit(state, 'neighbor planted', tree, tree, tree, 'player');
  record(state, script, () => runWaves(state, []), `You plant ${short(name)}`);
  return close(script, state, start);
}

// Season end, same order as economy.js endSeason. Each timer tree is its own cause.
export function season(state: any): Script {
  const script = blank('The season ends'), start = state.vitality;
  const queue = tickTimers(state);
  state.answered = new Set();
  record(state, script, () => runWaves(state, queue), null);
  const from = snap(state);
  const deaths = ageAndBlight(state);
  script.stages.push({ from, to: snap(state), fires: [], note: deaths.length ? `${deaths.length} tree${deaths.length === 1 ? ' dies' : 's die'} of age or blight` : 'Every tree grows one season older' });
  boardBreed(state);
  for (const t of deaths) emit(state, 'death', t, null, t);
  record(state, script, () => runWaves(state, []), null);
  for (const b of state.born) state.store.push({ id: state.nextStoreId++, genome: b.child, bornSeason: state.season });
  state.season++;
  startSeason(state);
  return close(script, state, start);
}

// The farmer bot, one move at a time: plant the next hand card beside the most trees, paying with the oldest seeds.
// Returns null when it cannot plant any more this season.
export function botMove(state: any): Script | null {
  const card = state.hand[0], pay = availableSeeds(state).slice(0, Math.max(0, nextCost(state) - state.energy)).map((i: any) => i.id);
  if (!card || pay.length < nextCost(state) - state.energy) return null;
  let at: any = null, top = -1;
  const mid = cellAt(state, SIZE / 2, SIZE / 2);
  if (!state.trees.length && canPlace(state, mid.x, mid.y)) { at = mid; top = 99; } // the bot starts an empty board in the centre
  for (const c of state.cells.values()) {
    if (!canPlace(state, c.x, c.y)) continue;
    const n = [...state.cells.values()].filter((o: any) => o.tree && Math.max(Math.abs(o.x - c.x), Math.abs(o.y - c.y)) === 1).length;
    if (n > top) { top = n; at = c; }
  }
  if (!at) return null;
  const title = `The farmer plants ${short(card.name)}`, script = blank(title), start = state.vitality, from = snap(state);
  script.origin = { x: at.x, y: at.y };
  record(state, script, () => play(state, { from: 'hand', index: 0, x: at.x, y: at.y, pay }), title);
  const after = script.stages[0]?.from ?? snap(state);
  script.stages.unshift({ from, to: after, fires: [], note: 'plant' });
  return close(script, state, start);
}

export function bestCell(state: any, name: string) {
  let best: { x: number; y: number; v: number } | null = null;
  for (const c of state.cells.values()) {
    if (!canPlace(state, c.x, c.y)) continue;
    const v = plant(cloneState(state), name, c.x, c.y).vitality;
    if (!best || v > best.v) best = { x: c.x, y: c.y, v };
  }
  return best;
}

export function setUp(state: any, name: string, x: number, y: number, age = 4, soil = 0) {
  const t = placeTree(state, genome(state, name), x, y, { age });
  cellAt(state, x, y).soil = soil;
  return t;
}

// The worked example from the design talk: 190 points x 6.5 = 1,235.
export function exampleBoard(once = true) {
  const s = newBoard(1, once);
  const put: [string, number, number, number, number][] = [
    ['Aspen', 1, 4, 5, 4], ['Oak', 1, 3, 5, 2], ['Birch', 0, 2, 3, 0], ['Willow', 1, 2, 3, 0], ['Rowan', 2, 5, 4, 0],
    ['Strangler Fig', 3, 4, 6, 4], ['Willow', 4, 3, 10, 0], ['Rowan', 5, 4, 5, 8], ['Elder', 5, 2, 5, 2],
    ['Hawthorn', 6, 1, 4, 0], ['Willow', 7, 0, 3, 0], ['Rowan', 7, 1, 4, 0], ['Willow', 7, 2, 3, 0]];
  for (const [n, x, y, age, soil] of put) setUp(s, n, x, y, age, soil);
  return s;
}
// One Oak on a timer, no combo: 30 points x 2 = 60.
export function singleBoard(once = true) {
  const s = newBoard(1, once);
  const oak = setUp(s, 'Oak', 3, 3, 5, 2);
  setUp(s, 'Birch', 2, 3, 2); setUp(s, 'Willow', 4, 3, 2); setUp(s, 'Willow', 3, 4, 2);
  oak.countdown = [1];
  return s;
}
// A forest grown by the farmer bot with the simulator's own economy.
export function grownBoard(seed = 1, seasons = 32, once = true) {
  const s = newBoard(seed, once);
  for (let i = 0; i < seasons; i++) { BOTS.farmer(s); endSeason(s); startSeason(s); }
  s.chainLog = []; s.events = [];
  return s;
}
