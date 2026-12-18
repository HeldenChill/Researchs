// Small hand-built boards run on the real waves engine. node traces.mjs prints each chain.
import { CONFIG } from '../../src/config.js';
import { makeState, placeTree } from '../../src/board.js';
import { presetByName, REACTION_PRESETS } from '../../src/presets.js';
import { tickTimers } from '../../src/season.js';
import { runWaves } from '../../src/waves.js';
import { placeStep } from '../../src/economy.js';
import { compileTree, GENOME_DEFAULTS } from './lib.mjs';

const CFG = { ...CONFIG, chainMode: 'waves', presetSet: 'reaction', seasonMode: 'multi', boardSize: 6 };
const preset = (n) => structuredClone(REACTION_PRESETS.find((p) => p.name === n) ?? presetByName(n));

export function board(trees, seed = 1) {
  const state = makeState(seed, CFG);
  for (const [g, x, y, age = 5] of trees) { const gen = typeof g === "string" ? preset(g) : g; placeTree(state, gen, x, y, { age, countdown: gen.rules.map(() => 1) }); }
  return state;
}
// Candidate sentence as a genome (default tags and lifespan, GENOME_DEFAULTS).
export function cand(sentence, name, extra = {}) {
  const c = compileTree(sentence);
  if (!c.ok) throw new Error(`${name}: ${c.reason}`);
  return { name, ...structuredClone(GENOME_DEFAULTS), ...extra, rules: [c.rule] };
}
// Uncompiled rule, for proving what the engine does with a sentence the gate rejects.
export const raw = (rule, name, extra = {}) => ({ name, ...structuredClone(GENOME_DEFAULTS), ...extra, rules: [rule] });

export function seasonEnd(state) {
  const q = tickTimers(state);
  state.answered = new Set();
  runWaves(state, q);
  return state;
}
export const plant = (state, g, x, y) => { placeStep(state, typeof g === 'string' ? preset(g) : g, x, y); return state; };
export const fired = (state) => state.chainLog.map((e) => `w${e.wave} ${e.name}${e.event !== 'timer' ? ` (${e.event})` : ''} -> ${e.targets.join(' ') || '-'}${e.gained ? ` +${e.gained}` : ''}`);

// ---- Scenarios ----
export const SCENARIOS = {
  // Aspen hears a neighbour planted on its roots, wakes the group; Hawthorn, when woken, adds to its neighbours.
  aspenWake: () => plant(board([['Aspen', 1, 1], ['Oak', 2, 1], ['Hawthorn', 2, 2]]), 'Oak', 0, 1),
  // Fig removes young Oak (blight snag), Rowan hears the death and clears the snag, Elder hears remove and wakes Fig.
  figRowanElder: () => seasonEnd(board([['Strangler Fig', 1, 1], ['Oak', 0, 1, 1], ['Rowan', 1, 0], ['Elder', 2, 1]])),
  // Same, Elder moved next to the snag cell: now it hears remove and wakes Fig and Rowan.
  figRowanElderNear: () => seasonEnd(board([['Strangler Fig', 1, 1], ['Oak', 0, 1, 1], ['Rowan', 1, 0], ['Elder', 0, 0], ['Oak', 2, 2]])),
  // Pair test: candidate "on death, range 1, activate" (Mourner) next to Fig and Oaks. Neither Fig alone nor Mourner alone wakes Oak.
  mournerWithFig: () => seasonEnd(board([['Strangler Fig', 1, 1], ['Oak', 0, 1, 1], [mourner(), 1, 2], ['Oak', 2, 2]])),
  mournerAlone: () => seasonEnd(board([['Oak', 0, 1, 1], [mourner(), 1, 2], ['Oak', 2, 2]])),
  figAlone: () => seasonEnd(board([['Strangler Fig', 1, 1], ['Oak', 0, 1, 1], ['Oak', 2, 2]])),
  // Engine-gate evidence: rejected sentences forced into the engine.
  firedBoost: () => seasonEnd(board([[raw({ when: { every: 1 }, reach: { range: 1 }, do: [{ verb: 'boost', amount: 1 }] }, 'FiredBoost'), 1, 1], ['Oak', 2, 1], ['Oak', 2, 2]])),
  auraAdd: () => seasonEnd(board([[raw({ when: { always: true }, reach: { range: 1 }, do: [{ verb: 'add', amount: 50 }] }, 'AuraAdd'), 1, 1], ['Oak', 2, 1]])),
  randomBreed: () => seasonEnd(board([[raw({ when: { every: 1 }, reach: { range: 1 }, pick: 1, do: [{ verb: 'change', op: 'create child' }] }, 'RandomBreed'), 1, 1],
    ['Oak', 0, 1, 1], ['Oak', 2, 1, 7]])),
};
export function mourner() {
  return cand({ actor: 'tree', when: { on: 'death' }, reach: { range: 1 }, kind: 'trees', do: [{ verb: 'activate' }] }, 'Mourner');
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`) {
  for (const [name, run] of Object.entries(SCENARIOS)) {
    const s = run();
    console.log(`\n## ${name}  vitality ${s.vitality}  births ${s.born.length}  snags ${[...s.cells.values()].filter((c) => c.snag).length}`);
    for (const l of fired(s)) console.log('  ' + l);
  }
}
