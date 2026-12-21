// Locks the experiment before measuring (handoff section 1). Writes evidence/manifest.json. run.mjs refuses to start if code changed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as L from './lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(here, '../../../src');
export const CODE = ['lib.mjs', 'run.mjs', 'preflight.test.mjs', '../pass-1/pacer.mjs'].map((f) => path.resolve(here, f))
  .concat(['board.js', 'agent.js', 'bots.js', 'economy.js', 'season.js', 'waves.js', 'rules.js', 'presets.js', 'rng.js', 'config.js', 'breed.js', 'boardbreed.js', 'reach.js', 'soil.js', 'distribution.js'].map((f) => path.join(src, f)));
export const codeHashes = () => Object.fromEntries(CODE.map((f) => [path.relative(here, f).replaceAll('\\', '/'), L.sha(fs.readFileSync(f))]));

export function manifest() {
  return {
    study: 'Forest_Bloom dead paths Pass 2', locked: new Date().toISOString(), node: process.version,
    config: { ...L.CFG, targets: undefined }, excludedFromPool: L.EXCLUDED, seeds: L.SEEDS, historySeasons: L.HISTORY_SEASONS,
    horizonEnds: L.HORIZON_ENDS, sampleEnds: L.SAMPLE_ENDS, plans: L.PLANS, draws: L.DRAWS,
    budget: { histories: 48, decisions: 48, continuations: 480, replays: 4, searchGames: 0 },
    policies: {
      ordinary: 'BOTS.farmer as farmerLoop (hash-checked against BOTS.farmer on a clone every season). Checkpoint after startSeason, before the first placement.',
      deliberate: `Builder. Template rows y+dy: T ${L.TEMPLATE.T}, A ${L.TEMPLATE.A}, R ${L.TEMPLATE.R}, F ${L.TEMPLATE.F}, V ${L.TEMPLATE.V}; anchors dy ${L.ANCHORS}. `
        + 'Slot order R, V, A, then F only when R, V and A are filled. Hand cards only for slots; store seeds are payment. First placement free; an extra only while '
        + `usable seeds minus its need stay >= ${L.RESERVE}. Unused free placement -> nursery rows ${L.NURSERY_ROWS} (Linden first, else first card that is neither fig-like nor a remover; most tree neighbours, then y, x; never in the fig reach or trigger cell). `
        + 'Missing draw: count a missed season. Blocked template cell (snag with no clearer in range, unrelated tree, or tree on T) at 2 checkpoints in a row: switch once to anchor dy -3. Builder never fires the trigger itself.',
    },
    scan: {
      stages: L.STAGES,
      routeB: 'Living, awake fig-like tree; victims = living trees its rule could select (pick ignored); unique -> trigger = first waker (on neighbor planted, roots, activate) whose network holds the fig, first legal cell within 1 of it and outside the fig reach (y, x order); clearer = awake death-listening deadwood remover covering the victim cell; cards: trigger = first card (hand order, then store oldest) that is neither remover nor waker (else first non-remover), successor = next distinct non-remover; seeds: oldest first, each placement pays what it lacks (costs p, p+1); alternative site = any other legal cell.',
      routeA: 'Fig-like card in hand or usable store; fig cell legal, distance >= 2 from every waker, touching that waker network, exactly one victim in its reach; trigger cell within 1 of the waker, outside the fig reach; costs p, p+1, p+2.',
      priority: 'Route A at stage 7 first, then route B at stage 7 in tree order. Ambiguous targets (more than one) never nominated, counted.',
      firstDecision: 'First nominated checkpoint per history. The history then continues unmodified and keeps counting.',
    },
    plans: {
      replant: '[fig] trigger, then successor on the victim cell if cleared; else no successor (fallback).',
      elsewhere: '[fig] trigger, then successor on the rival cell: legal, not the victim cell, most occupied neighbours (trees + snags), then y, x.',
      save: '[fig] trigger, end season.',
      keep: 'Farmer this season with no fig-like or remover cards and no cell within 1 of any waker. Plain farmer afterwards.',
      wait: 'Keep restrictions plus victim cell barred and a store successor reserved, every season, until the victim is gone and its cell is free; then that season\'s free placement goes there (reserved store successor if still usable, else hand card 0). Plain farmer afterwards. Fig or blight removal is a competing event, never a natural wait.',
      decisionSeason: 'Every arm ends the decision season after its plan actions. Later seasons: farmer (wait: the wait rule).',
      rivalSites: 'Chosen from visible information at the time of the successor placement.',
    },
    draws: { native: 'each arm keeps its own RNG', matched: 'later hands drawn from makeRng(fnv(history|season)) swapped in only during startSeason; decision hand unchanged; hand hashes asserted equal each season' },
    outcome: { primary: 'paired difference in cumulative Vitality from the checkpoint through 6 season ends', horizons: ['post-action', ...L.SAMPLE_ENDS.map((e) => `end ${e}`)],
      comparisons: { site: 'replant - elsewhere', cost: 'replant - save', strategy: 'replant - keep', timing: 'replant - wait' } },
    stopping: 'Pacer second overrun, owner heat warning, any invalid arm reported (never retried), budget exhausted. Wave cap hit marks a branch unresolved.',
    cpu: { workers: 1, priority: 'below normal', targetOneCpu: 0.5, sliceMs: 50, pauseAtMsPerSecond: 700, stopOnSecondOverrun: true },
    code: codeHashes(),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = path.join(here, 'evidence', 'manifest.json');
  if (fs.existsSync(out)) { console.error('manifest already locked; refuse to overwrite'); process.exit(2); }
  const m = manifest();
  fs.writeFileSync(out, JSON.stringify(m, null, 1));
  console.log('locked', L.sha(fs.readFileSync(out)).slice(0, 8));
}
