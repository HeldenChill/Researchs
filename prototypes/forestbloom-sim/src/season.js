// Season order, death and blight.
import { key } from './board.js';
import { depositDeath } from './soil.js';
import { breedCostOf, grouped } from './groups.js';
import { standsOn } from './ground.js';

// Life length in seasons: genome lifespan x cfg.lifeScale (1 = unchanged). `worn`: years this tree paid for forced births.
// Kept off the genome, or every later child would inherit the loss (repaired 2026-12-25).
export const lifeOf = (state, tree) => (tree.genome.lifespan - (tree.worn ?? 0)) * (state.cfg.lifeScale ?? 1);

// Takes years of life from a living tree. True when none are left, so it must die now.
export function takeYears(state, tree, years) {
  tree.worn = (tree.worn ?? 0) + years;
  return tree.age >= lifeOf(state, tree);
}

// L19 (owner 2026-12-25, group set, chainMode waves): the share of its whole life every birth costs a parent. Zero: only a forced birth costs, a year.
// Whole life: as it was planted, not what is left. Rounded to a tenth of a year, so ten times 1.2 is 12.
const wornAfterBirth = (state, tree) => Math.round(10 * ((tree.worn ?? 0) + tree.genome.lifespan * breedCostOf(state.cfg))) / 10;
export const mayBreed = (state, tree) => !breedCostOf(state.cfg) || tree.age < lifeOf(state, { ...tree, worn: wornAfterBirth(state, tree) });
export function payBirth(state, tree, forced) {
  if (breedCostOf(state.cfg)) tree.worn = wornAfterBirth(state, tree);
  else if (forced) tree.worn = (tree.worn ?? 0) + 1;
}

// Group set only: a dead tree remembers the years it lived (Cypress) and what it was (L21).
const lived = (state, tree) => (grouped(state.cfg) ? { lived: tree.age, genome: tree.genome } : {});

// age: normal snag. removed: old (age >= lifespan - oldAgeMargin) gives a normal snag, young a blight snag. The group set has no blight.
export function killTree(state, tree, cause) {
  const old = tree.age >= lifeOf(state, tree) - state.cfg.oldAgeMargin;
  const blight = cause === 'removed' && !old && (state.cfg.killPoison ?? !grouped(state.cfg));
  const cell = state.cells.get(key(tree.x, tree.y));
  depositDeath(state, tree, lifeOf(state, tree), old, cause);
  if (cause === 'removed') cell.soil += tree.age * (state.cfg.killSoil ?? (grouped(state.cfg) ? 1 : 0)); // W14
  cell.tree = null;
  cell.past = (cell.past ?? 0) + tree.age; // years lived here by all trees before
  cell.snag = blight ? { tags: ['deadwood', 'blight', ...tree.genome.tags], blight: true, fromId: tree.id, ...lived(state, tree) } : { tags: ['deadwood'], blight: false, fromId: tree.id, ...lived(state, tree) };
  if (blight) state.stats.blightSnags++;
  tree.alive = false;
  state.trees = state.trees.filter((t) => t !== tree);
}

import { canPlace, placeTree, inRange } from './board.js';
import { effectiveN, fire } from './rules.js';
import { boardBreed } from './boardbreed.js';
import { runWaves, emit } from './waves.js';

const kinTags = (tags) => tags.filter((t) => t !== 'deadwood' && t !== 'blight');

// Per-tree season reset, then timer countdowns; returns the timer fire queue.
export function tickTimers(state) {
  for (const t of state.trees) { t.fires = 0; t.calledBy = new Set(); t.cooldown = Math.max(0, (t.cooldown ?? 0) - 1); t.asleep = false; }
  const queue = [];
  for (const t of state.trees) t.genome.rules.forEach((r, i) => {
    if (!r.when.every || r.when.mature > t.age) return;
    const n = effectiveN(state, t, i);
    t.countdown[i] = Math.min(t.countdown[i], n) - 1;
    if (t.countdown[i] <= 0) { queue.push({ tree: t, i }); t.countdown[i] = n; }
  });
  return queue;
}

// Aging deaths, then one ring of blight spread from the board before this step; returns all deaths.
export function ageAndBlight(state) {
  const deaths = [];
  for (const t of [...state.trees]) { if (!standsOn(state, t, 'frost')) t.age++; if (t.age >= lifeOf(state, t)) { killTree(state, t, 'age'); deaths.push(t); } }
  const blights = [...state.cells.values()].filter((c) => c.snag?.blight);
  const turn = new Set();
  for (const b of blights) for (const c of inRange(state, b.x, b.y, 1)) {
    if (c.tree && c.tree.genome.tags.some((t) => kinTags(b.snag.tags).includes(t))) turn.add(c.tree);
  }
  for (const t of turn) {
    const cell = state.cells.get(key(t.x, t.y)), life = lifeOf(state, t);
    depositDeath(state, t, life, t.age >= life - state.cfg.oldAgeMargin, 'blight');
    cell.tree = null;
    cell.snag = { tags: ['deadwood', 'blight', ...t.genome.tags], blight: true, fromId: t.id, ...lived(state, t) };
    t.alive = false;
    deaths.push(t);
    state.stats.blightSnags++;
  }
  state.trees = state.trees.filter((t) => t.alive);
  // Snag rot (2026-12-17 test): a snag disappears after cfg.snagRot seasons. Off (Infinity) by default. No event emitted.
  if (Number.isFinite(state.cfg.snagRot)) for (const c of state.cells.values()) {
    if (!c.snag) continue;
    c.snag.age = (c.snag.age ?? 0) + 1;
    if (c.snag.age >= state.cfg.snagRot) c.snag = null;
  }
  return deaths;
}

// One season, order as 04 section 1.
export function runSeason(state, placement) {
  const cfg = state.cfg;
  const start = state.vitality;
  let placed = false;
  if (placement && canPlace(state, placement.x, placement.y)) {
    const placedTree = placeTree(state, placement.genome, placement.x, placement.y);
    if (cfg.chainMode === 'waves') emit(state, 'neighbor planted', placedTree, placedTree, placedTree, 'player');
    state.stats.types.add(placement.genome.name);
    placed = true;
  }
  const queue = tickTimers(state);
  let chain = 0;
  if (cfg.chainMode === 'waves') {
    state.answered = new Set();
    chain = runWaves(state, queue).waves;
  } else while (queue.length) {
    const { tree, i } = queue.shift();
    if (!tree.alive || tree.fires >= cfg.fireCap) continue;
    fire(state, tree, i, queue);
    chain++;
  }
  state.stats.maxChain = Math.max(state.stats.maxChain, chain);
  const deaths = ageAndBlight(state);
  boardBreed(state);
  if (cfg.chainMode === 'waves') {
    // End-of-season run: age and blight deaths, board births. Same answered set as the main run.
    for (const t of deaths) emit(state, 'death', t, null, t);
    runWaves(state, []);
  }
  state.stats.births += state.born.length;
  for (const b of state.born) state.stats.bornKinds.add(JSON.stringify([b.child.tags, b.child.lifespan, b.child.rules]));
  settleBirths(state);
  state.born = [];
  state.season++;
  return { vitalityGained: state.vitality - start, placed };
}

// Breeding experiment 08: what a birth becomes, by cfg.breedMode.
function settleBirths(state) {
  const cfg = state.cfg;
  const mode = cfg.breedMode;
  if (mode === 'hand') { for (const b of state.born.slice(0, cfg.seedlingCap)) state.hand.push(b.child); return; }
  if (mode === 'bank') { state.seeds += state.born.length; return; }
  if (mode === 'graft') {
    const scores = (t) => t.genome.rules.some((r) => r.do.some((d) => d.verb === 'add' || d.verb === 'boost'));
    for (const { parent, partner } of state.born) {
      const alive = [parent, partner].filter((t) => t.alive);
      const to = alive.find(scores) ?? (partner.alive ? partner : alive[0]);
      if (to) to.level = (to.level ?? 0) + 1;
    }
    return;
  }
  // sprout and grove: the child grows next to its parent as a sapling; no free cell, the seed is lost.
  for (const { child, parent } of state.born) {
    const cell = inRange(state, parent.x, parent.y, 1).find((c) => !c.tree && !c.snag);
    if (!cell) continue;
    child.rules.forEach((r) => { if (r.when.every) r.when.mature = Math.max(r.when.mature ?? 0, cfg.sproutMature); });
    placeTree(state, child, cell.x, cell.y, { asleep: true });
  }
  if (mode === 'grove') fuseGroves(state);
}

// A 2 x 2 square of living trees sharing a non-deadwood tag fuses: top-left gains groveLevels, the other 3 leave cleanly.
function fuseGroves(state) {
  for (let y = 0; y < state.size - 1; y++) for (let x = 0; x < state.size - 1; x++) {
    const cells = [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]].map(([a, b]) => state.cells.get(key(a, b)));
    if (!cells.every((c) => c.tree)) continue;
    const shared = cells[0].tree.genome.tags.filter((t) => cells.every((c) => c.tree.genome.tags.includes(t)));
    if (!shared.length) continue;
    const keep = cells[0].tree;
    keep.level = (keep.level ?? 0) + state.cfg.groveLevels;
    for (const c of cells.slice(1)) { c.tree.alive = false; c.tree = null; }
    state.trees = state.trees.filter((t) => t.alive);
    state.stats.groves = (state.stats.groves ?? 0) + 1;
  }
}
