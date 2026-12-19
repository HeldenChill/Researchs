// Soil Language v1 (design 2026-12-19), used when cfg.soilModel === 'v1'. Each cell holds:
//   m0  natural Mult, fixed      mc  cultivated Mult, spent by productive fires      p  Potential, never scores
import { makeRng } from './rng.js';

export const isV1 = (state) => state.cfg.soilModel === 'v1';
export const soilMult = (cell) => cell.m0 + cell.mc;

const ok = (x) => typeof x === 'number' && Number.isFinite(x) && x >= 0;
const bounds = (v) => (Array.isArray(v) ? v : [v, v]);

function checkConfig(cfg) {
  if (!['scalar', 'v1'].includes(cfg.soilModel ?? 'scalar')) throw new Error(`unknown soilModel "${cfg.soilModel}"`);
  if (cfg.soilModel !== 'v1') return;
  if (cfg.chainMode !== 'waves') throw new Error('soil v1 needs chainMode waves');
  if (cfg.scoring !== 'd') throw new Error('soil v1 needs scoring d');
  if (!(ok(cfg.soilK) && cfg.soilK > 0)) throw new Error('soilK must be a positive number');
  for (const k of ['soilDelta', 'soilLegacy', 'soilEarlyYield']) if (!ok(cfg[k])) throw new Error(`${k} must be 0 or more`);
  const { type, m0, p, scale = 4 } = cfg.soilMap ?? {};
  if (!['uniform', 'regions'].includes(type)) throw new Error(`unknown soilMap type "${type}"`);
  if (![...bounds(m0), ...bounds(p)].every(ok) || !(ok(scale) && scale > 0)) throw new Error('soilMap needs values of 0 or more');
}

// Smooth value noise: random corners every `scale` cells, blended, then stretched to fill 0..1.
function field(size, scale, rng) {
  const n = Math.ceil(size / scale) + 2;
  const corner = Array.from({ length: n * n }, () => rng.next());
  const smooth = (t) => t * t * (3 - 2 * t);
  const raw = [];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const gx = Math.floor(x / scale), gy = Math.floor(y / scale), u = smooth(x / scale - gx), v = smooth(y / scale - gy);
    const at = (i, j) => corner[(gy + j) * n + gx + i];
    raw.push((at(0, 0) * (1 - u) + at(1, 0) * u) * (1 - v) + (at(0, 1) * (1 - u) + at(1, 1) * u) * v);
  }
  const lo = Math.min(...raw), span = Math.max(...raw) - lo || 1;
  return raw.map((r) => (r - lo) / span);
}

// The map has its own random stream, so it never shifts hands, picks or breeding.
export function initSoil(state, seed) {
  const cfg = state.cfg;
  checkConfig(cfg);
  if (!isV1(state)) return;
  state.soilSeed = (seed ^ 0x7d157e1b) >>> 0; // start of the tie-break stream for shared transfers
  const { type, m0, p, scale = 4 } = cfg.soilMap;
  const cells = [...state.cells.values()]; // y then x
  const rng = makeRng((seed ^ 0x5011a11d) >>> 0);
  const flat = cells.map(() => 0);
  const a = type === 'regions' ? field(state.size, scale, rng) : flat;
  const b = type === 'regions' ? field(state.size, scale, rng) : flat;
  const mix = ([lo, hi], t) => lo + (hi - lo) * t;
  cells.forEach((c, i) => Object.assign(c, { m0: mix(bounds(m0), a[i]), mc: 0, p: mix(bounds(p), b[i]) }));
  state.stats.soil = { deposited: 0, deathDeposited: 0, deaths: 0, sacrifices: 0, transferred: 0, converted: 0, depleted: 0, charges: 0, emptyCharges: 0, peakMc: 0, peakOwn: 0, nonFinite: 0 };
}

const isDeposit = (s) => s.verb === 'add' && (s.to === 'soil' || s.to === 'potential');
export const isSoilStep = (s) => isDeposit(s) || s.verb === 'transfer' || s.verb === 'convert';

// Runs one soil step on one target cell and returns its trace. Spending is clamped to the Potential in stock.
export function applySoil(state, tree, step, cell, requested) {
  const L = state.stats.soil, own = state.cells.get(`${tree.x},${tree.y}`), name = (c) => `${c.x},${c.y}`;
  const want = Math.max(0, requested);
  if (isDeposit(step)) {
    cell.p += want; L.deposited += want;
    return { op: 'deposit', cell: name(cell), requested, actual: want };
  }
  if (step.verb === 'transfer') {
    const [from, to] = step.dir === 'in' ? [cell, own] : [own, cell];
    const actual = from === to ? 0 : Math.min(want, from.p);
    from.p -= actual; to.p += actual; L.transferred += actual;
    return { op: 'transfer', from: name(from), cell: name(to), requested, actual };
  }
  const actual = Math.min(want, cell.p);
  cell.p -= actual; cell.mc += state.cfg.soilK * actual;
  L.converted += actual; L.peakMc = Math.max(L.peakMc, cell.mc);
  return { op: 'convert', cell: name(cell), requested, actual };
}

// After the return pass: one charge per tree that returned value in this run, on the cell where it fired.
export function chargeRun(state, run) {
  const L = state.stats.soil, paid = new Set();
  for (const e of run) {
    L.peakOwn = Math.max(L.peakOwn, e.own);
    if (!Number.isFinite(e.value)) L.nonFinite++;
    if (!(e.base + e.absorbed > 0) || paid.has(e.listenerId)) continue;
    paid.add(e.listenerId);
    const cell = state.cells.get(e.cell);
    // Conversions after this fire's wave snapshot survive. False replays the original end-of-run charge.
    const eligible = state.cfg.soilChargeCaptured === false ? cell.mc : e.mcUsed;
    const spent = Math.min(cell.mc, state.cfg.soilDelta, eligible);
    cell.mc -= spent; e.charge = spent; e.mcLeft = cell.mc;
    L.depleted += spent; L.charges++;
    if (spent === 0) L.emptyCharges++;
  }
}

// Called once from each death path, before the tree is marked dead. Genome sets the amount, age scales it.
// A direct removal pays factor x legacy inside the species' inclusive age window. Omit maxAge for no upper limit.
// cause is 'age', 'removed' or 'blight'. Without the field nothing changes.
export function depositDeath(state, tree, life, old, cause) {
  if (!isV1(state) || !tree.alive) return;
  const cfg = state.cfg, share = life > 0 ? Math.min(1, tree.age / life) : 1;
  const legacy = tree.genome.legacy ?? cfg.soilLegacy, gift = tree.genome.sacrifice;
  const bonus = cause === 'removed' && gift && tree.age >= gift.minAge && tree.age <= (gift.maxAge ?? Infinity);
  const amount = bonus ? legacy * gift.factor : legacy * share * (old ? 1 : cfg.soilEarlyYield);
  if (bonus) state.stats.soil.sacrifices++;
  state.cells.get(`${tree.x},${tree.y}`).p += amount;
  state.stats.soil.deathDeposited += amount; state.stats.soil.deaths++;
}
