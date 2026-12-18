// Roster experiments: same economy game, only the draw pool changes.
import { createHash } from 'node:crypto';
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
// ENGINE=tg3|tg5 runs a variant copy made by make-variant.mjs; default is the real src.
export const ENGINE = process.env.ENGINE ?? 'src';
const root = ENGINE === 'src' ? '../../src/' : `./variants/${ENGINE}/`;
const { makeState } = await import(root + 'board.js');
const { startSeason, endSeason } = await import(root + 'economy.js');
const { ECONOMY_CFG } = await import(root + 'economy-run.js');
const { BOTS } = await import(root + 'bots.js');
import { REACTION_PRESETS } from '../../src/presets.js';
import { compileTree, GENOME_DEFAULTS, generate, show } from './lib.mjs';

export const CFG = { ...ECONOMY_CFG };               // doc 11 setup: waves, multi, lifeScale 1, snagRot off, hand 3
export const PLAY_BOTS = ['network', 'farmer', 'saver', 'spreader']; // ordinary play; greedy (lookahead) too slow for sweeps
export const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export const ORIGINAL = () => structuredClone(REACTION_PRESETS);
export function treeOf(sentence, name) {
  const c = compileTree(sentence);
  if (!c.ok) throw new Error(`${name}: ${c.reason}`);
  return { name, ...structuredClone(GENOME_DEFAULTS), rules: [c.rule] };
}
const T = (when, reach, kind, steps, extra = {}) => ({ actor: 'tree', when, reach, kind, do: steps, ...extra });
export const GROUPS = {
  G1: treeOf(T({ on: 'death' }, { range: 1 }, 'trees', [{ verb: 'activate' }]), 'G1 Mourner'),
  G2: treeOf(T({ on: 'birth' }, { range: 1 }, 'trees', [{ verb: 'add', amount: 10 }]), 'G2 Cradle'),
  G3: treeOf(T({ every: 2 }, { range: 2 }, 'snags', [{ verb: 'change', op: 'remove' }, { verb: 'add', amount: 20 }]), 'G3 Harvester'),
  G4: treeOf(T({ on: 'planted' }, { range: 1 }, 'trees', [{ verb: 'add', amount: 10 }]), 'G4 Welcome'),
  G5: treeOf(T({ every: 2 }, { range: 1 }, 'trees', [{ verb: 'change', op: 'remove' }, { verb: 'add', amount: { read: 'target.age', times: 10 } }],
    { filter: { tags: ['conifer'] }, select: { pick: 1, by: 'random' } }), 'G5 Culler'),
};

// Live candidates as named genomes (name = short sentence).
let LIVE;
export function liveTrees() {
  // Ids stay as in priority.json (C = no snag+pick). TG-6 is fixed, so snag+pick candidates now join as S ids.
  if (!LIVE) {
    const all = generate().candidates.filter((c) => c.engine && !c.inert);
    const snagPick = (c) => c.sentence.kind === 'snags' && c.sentence.select;
    const mk = (c, name) => ({ key: c.key, hears: c.hears, emits: c.emits, outputs: c.outputs, sentence: c.sentence, tree: { name, ...structuredClone(GENOME_DEFAULTS), rules: [c.rule] }, text: show(c.sentence) });
    LIVE = [...all.filter((c) => !snagPick(c)).map((c, i) => mk(c, `C${i}`)), ...all.filter(snagPick).map((c, i) => mk(c, `S${i}`))];
  }
  return LIVE;
}
export const liveByName = (n) => liveTrees().find((c) => c.tree.name === n);

const kindOf = (name) => (name.includes(' x ') ? 'hybrid' : name);
const bump = (o, k, x = 1) => { o[k] = (o[k] ?? 0) + x; };

export function playGame(seed, pool, botName, cfg = CFG) {
  const s = makeState(seed, cfg);
  s.pool = structuredClone(pool);
  const bot = BOTS[botName];
  const planted = {}, gain = {}, fires = {}, byEvent = {}, pairs = {}, byYear = [];
  // Fold and clear logs each season: exploding games otherwise run out of memory.
  // Hybrid names nest both parents (length doubles per generation): shorten each season. Cosmetic only.
  const shorten = (g) => { if (g.name.includes(' x ') && g.name.length > 40) g.name = `hybrid x g${g.lineage?.gen ?? 0}`; };
  const t0 = Date.now();
  let runaway = false;
  const fold = () => {
    for (const t of s.trees) shorten(t.genome); for (const it of s.store) shorten(it.genome);
    for (const e of s.chainLog) { const k = kindOf(e.name); bump(fires, k); bump(byEvent, e.event); bump(pairs, `${k}|${e.event}`); if (e.gained) bump(gain, k, e.gained); }
    s.chainLog = []; s.log = []; s.stats.bornKinds.clear();
  };
  for (let i = 0; i < cfg.years * cfg.seasonsPerYear; i++) {
    startSeason(s);
    const before = s.nextId;
    bot(s);
    for (const t of s.trees) if (t.id >= before) bump(planted, kindOf(t.genome.name));
    fold();
    endSeason(s);
    fold();
    if ((i + 1) % cfg.seasonsPerYear === 0) byYear.push(s.vitality);
    if (s.stats.runaway || Date.now() - t0 > 30000) { runaway = true; break; } // runaway cap, counted per roster
  }
  return { vitality: s.vitality, runaway, guard: !!s.stats.runaway, seasons: s.season, storeEnd: s.store.length, births: s.stats.births, planted, gain, fires, byEvent, pairs,
    cumulative: byYear.reduce((a, b) => a + b, 0), maxWaves: s.stats.maxWaves, waveCapHits: s.stats.waveCapHits };
}

const median = (xs) => { const a = [...xs].sort((p, q) => p - q), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
// Effective number of contributors: exp(Shannon entropy) of the Vitality shares.
export const effective = (shares) => { const tot = Object.values(shares).reduce((a, b) => a + b, 0); if (!tot) return 0;
  let h = 0; for (const v of Object.values(shares)) if (v > 0) { const p = v / tot; h -= p * Math.log(p); } return Math.exp(h); };

// Disk cache keyed by engine + pool content + seeds + bots: checkpoint, resume and reuse across phases.
const CACHE = new URL('./results/cache/', import.meta.url);
mkdirSync(CACHE, { recursive: true });
const hashOf = (x) => createHash('sha1').update(JSON.stringify(x)).digest('hex').slice(0, 16);

export function evaluate(pool, { seeds = SEEDS, bots = PLAY_BOTS, cfg = {} } = {}) {
  const key = 'v2-' + hashOf([ENGINE, pool, seeds, bots, cfg]);
  const full = { ...CFG, ...cfg };
  const file = new URL(`${key}.json`, CACHE);
  if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8'));
  const perBot = {}, gain = {}, planted = {}, fires = {}, byEvent = {}, pairs = {}, perSeed = [];
  let peak = 0, capHits = 0, runaways = 0, guards = 0, cumulative = 0;
  for (const b of bots) {
    const v = [];
    for (const seed of seeds) {
      const t0 = Date.now();
      const r = playGame(seed, pool, b, full);
      if (Date.now() - t0 > 10000) console.error(`slow game: bot ${b} seed ${seed} ${Math.round((Date.now() - t0) / 1000)} s vitality ${Math.round(r.vitality)}`);
      v.push(r.vitality); runaways += r.runaway; guards += r.guard; peak = Math.max(peak, r.vitality); capHits += r.waveCapHits; cumulative += r.cumulative;
      perSeed.push({ bot: b, seed, vitality: r.vitality, runaway: r.runaway, seasons: r.seasons, births: r.births, maxWaves: r.maxWaves });
      for (const [k, x] of Object.entries(r.gain)) bump(gain, k, x);
      for (const [k, x] of Object.entries(r.planted)) bump(planted, k, x);
      for (const [k, x] of Object.entries(r.fires)) bump(fires, k, x);
      for (const [k, x] of Object.entries(r.byEvent)) bump(byEvent, k, x);
      for (const [k, x] of Object.entries(r.pairs)) bump(pairs, k, x);
    }
    perBot[b] = { median: median(v), logMean: v.reduce((a, x) => a + Math.log(1 + x), 0) / v.length, min: Math.min(...v), max: Math.max(...v) };
  }
  const tot = Object.values(gain).reduce((a, b) => a + b, 0);
  const top = Object.entries(gain).sort((a, b) => b[1] - a[1])[0] ?? ['-', 0];
  const ev = { size: pool.length, perBot, peak, cumulative: cumulative / perSeed.length, capHits, runaways, guards, gain, planted, fires, byEvent, pairs, perSeed,
    effective: effective(gain), top: top[0], topShare: tot ? top[1] / tot : 0 };
  writeFileSync(file, JSON.stringify(ev));
  return ev;
}

// Score against a baseline: ratio of geometric-mean Vitality (over seeds, then over bots).
export function relScore(ev, base) {
  const bots = Object.keys(base.perBot);
  return Math.exp(bots.reduce((a, b) => a + ev.perBot[b].logMean - base.perBot[b].logMean, 0) / bots.length);
}
// Padding tree: never changes the game, only takes a draw slot and a cell (dilution control).
export const INERT = () => treeOf({ actor: 'tree', when: { on: 'planted' }, reach: { roots: true }, kind: 'snags', do: [{ verb: 'activate' }] }, 'Inert');
export const padded = (n) => [...ORIGINAL(), ...Array.from({ length: n - 11 }, (_, i) => ({ ...INERT(), name: `Inert${i + 1}` }))];
// Chance one given tree is in a 3-card hand drawn with replacement from n.
export const drawOdds = (n, hand = CFG.handSize) => 1 - (1 - 1 / n) ** hand;
