// Policy study (handoff 2026-12-18 section 2; R4). Whole games, same seeds and engine, four placement/timing policies
// that all take cards in hand order, plus card-priority specialists (one per tree, cluster cell) as comparison.
//   cluster  : every affordable card, cell with most trees in range 1 (= farmer).
//   spread   : every affordable card, cell farthest from trees and snags.
//   wait     : only the free placement each season (never pays seeds), cluster cell. Store seeds kept.
//   sacrifice: every affordable card; a tree remover goes where its reach covers most living trees, a snag remover
//              (deadwood filter) where it covers most snags, other cards on the cluster cell.
// Per game: outcomes (final, cumulative yearly, peak season), action history (card shares, neighbours at placement,
// placements per season, store plays) and final layout (trees, snags, blight, mean tree neighbours, kind mix).
// ENGINE=guardtrace node --max-old-space-size=8192 policies.mjs F2r3,A 101-120 sel -> results/decisions/policies-<tag>.jsonl
import { existsSync, readFileSync, appendFileSync } from 'node:fs';
if (process.env.ENGINE !== 'guardtrace') throw new Error('run with ENGINE=guardtrace');
const { CFG } = await import('./roster.mjs');
const { STUDY } = await import('./rosters.mjs');
const root = './variants/guardtrace/';
const { makeState, canPlace, inRange } = await import(root + 'board.js');
const { startSeason, endSeason, play, availableSeeds, nextCost } = await import(root + 'economy.js');
const { oldestSeeds } = await import(root + 'bots.js');
const { covers } = await import(root + 'reach.js');
const { clusterCell, spreadCell, tidy } = await import('./decisions.mjs');

const kind = (n) => (n.includes(' x ') || n.startsWith('hybrid') ? 'hybrid' : n);
const legal = (s) => [...s.cells.values()].filter((c) => canPlace(s, c.x, c.y));
const isRemover = (g) => g.rules.some((r) => r.do.some((d) => d.op === 'remove'));
const isHarvest = (g) => g.rules.some((r) => r.do.some((d) => d.op === 'remove') && r.filter?.tags?.includes('deadwood'));
function reachCount(s, g, c, want) {
  let n = 0;
  for (const r of g.rules) { const reach = r.reach.roots ? { range: 1 } : r.reach;
    for (const o of s.cells.values()) if ((o.x !== c.x || o.y !== c.y) && covers(reach, o.x - c.x, o.y - c.y) && want(o)) n++; }
  return n;
}
function sacrificeCellFor(s, g) {
  if (!isRemover(g)) return clusterCell(s);
  const want = isHarvest(g) ? (o) => !!o.snag : (o) => !!o.tree;
  let top = null, v = -1; for (const c of legal(s)) { const x = reachCount(s, g, c, want); if (x > v) { v = x; top = c; } }
  return top;
}
const handFirst = (s) => (s.hand.length ? { from: 'hand', index: 0, g: s.hand[0] } : null);
function loop(s, cellOf, { card = handFirst, free = false } = {}) {
  for (;;) {
    if (free && s.placementsThisSeason > 0) return;
    const c = card(s); if (!c) return;
    const pay = oldestSeeds(s, nextCost(s) - s.energy, c.id); if (!pay) return;
    const at = cellOf(s, c.g); if (!at) return;
    const { g, ...mv } = c;
    if (!play(s, { ...mv, x: at.x, y: at.y, pay }).ok) return;
  }
}
export const POLICIES = {
  cluster: (s) => loop(s, (st) => clusterCell(st)),
  spread: (s) => loop(s, (st) => spreadCell(st)),
  wait: (s) => loop(s, (st) => clusterCell(st), { free: true }),
  sacrifice: (s) => loop(s, (st, g) => sacrificeCellFor(st, g)),
};
export const specialistOf = (fav) => (s) => loop(s, (st) => clusterCell(st), { card: (st) => {
  const h = st.hand.findIndex((g) => g.name === fav); if (h >= 0) return { from: 'hand', index: h, g: st.hand[h] };
  const it = availableSeeds(st).find((x) => x.genome.name === fav); if (it) return { from: 'store', id: it.id, g: it.genome };
  return handFirst(st); } });

export function policyGame(seed, pool, policy, { timeoutMs = 30000 } = {}) {
  const s = makeState(seed, { ...CFG }); s.pool = structuredClone(pool);
  const cards = {}, t0 = Date.now(); let nb = 0, plays = 0, storePlays = 0, peak = 0, cum = 0, end = 'complete';
  const history = [], snaps = {}; let fullAt = null;
  for (let i = 0; i < CFG.years * CFG.seasonsPerYear; i++) {
    startSeason(s); const v0 = s.vitality, before = s.nextId, st0 = s.store.length;
    policy(s);
    const placed = s.trees.filter((t) => t.id >= before);
    for (const t of placed) { cards[kind(t.genome.name)] = (cards[kind(t.genome.name)] ?? 0) + 1; nb += inRange(s, t.x, t.y, 1).filter((n) => n.tree && n.tree !== t).length; }
    plays += placed.length; storePlays += placed.filter((t) => kind(t.genome.name) === 'hybrid').length;
    history.push(placed.map((t) => `${kind(t.genome.name)}@${t.x},${t.y}`).join(' '));
    tidy(s); endSeason(s); tidy(s);
    if (fullAt === null && !legal(s).length) fullAt = i;
    if (i === 19 || i === 39) snaps[i + 1] = snap(s);
    peak = Math.max(peak, s.vitality - v0);
    if ((i + 1) % CFG.seasonsPerYear === 0) cum += s.vitality;
    if (s.stats.runaway) { end = 'guard'; break; }
    if (Date.now() - t0 > timeoutMs) { end = 'timeout'; break; }
  }
  const layout = snap(s);
  return { seed, end, seasons: history.length, vitality: s.vitality, cumulative: cum, peak, plays, storePlays, neighboursAtPlay: plays ? nb / plays : 0, cards, layout, snaps, fullAt, history, births: s.stats.births };
}
function snap(s) {
  const cells = [...s.cells.values()];
  return { trees: s.trees.length, snags: cells.filter((c) => c.snag).length, blight: cells.filter((c) => c.snag?.blight).length,
    treeNeighbours: s.trees.length ? s.trees.reduce((a, t) => a + inRange(s, t.x, t.y, 1).filter((n) => n.tree && n.tree !== t).length, 0) / s.trees.length : 0,
    kinds: s.trees.reduce((o, t) => ((o[kind(t.genome.name)] = (o[kind(t.genome.name)] ?? 0) + 1), o), {}),
    grid: Array.from({ length: s.size }, (_, y) => Array.from({ length: s.size }, (_, x) => { const c = s.cells.get(`${x},${y}`); return c.tree ? 'T' : c.snag ? (c.snag.blight ? 'b' : 's') : '.'; }).join('')) };
}

const isMain = import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`;
if (isMain) {
  const names = process.argv[2].split(','), [lo, hi] = process.argv[3].split('-').map(Number), tag = process.argv[4] ?? `${lo}-${hi}`;
  const out = `results/decisions/policies-${tag}.jsonl`;
  const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').trim().split('\n').filter(Boolean).map((l) => { const j = JSON.parse(l); return `${j.roster}|${j.policy}|${j.seed}`; }) : []);
  const log = (...a) => console.error(new Date().toISOString().slice(11, 19), ...a);
  for (const r of names) {
    const pool = STUDY[r]();
    const pols = { ...POLICIES, ...Object.fromEntries([...new Set(pool.map((t) => t.name))].filter((n) => !n.startsWith('Inert')).map((n) => [`spec:${n}`, specialistOf(n)])) };
    for (const [p, f] of Object.entries(pols)) {
      for (let seed = lo; seed <= hi; seed++) {
        if (done.has(`${r}|${p}|${seed}`)) continue;
        const g = policyGame(seed, pool, f);
        appendFileSync(out, JSON.stringify({ roster: r, policy: p, ...g }) + '\n');
      }
      log(r, p, 'done');
    }
  }
  log('all done');
}
