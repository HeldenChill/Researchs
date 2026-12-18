// Owner priority groups (2026-12-18): A original 11, B original + G1-G5, C original + random trees,
// D original + systematically chosen complementary trees, E entirely new 11-tree sets.
// node run-priority.mjs  -> results/priority.json, progress on stderr.
//
// Noise controls (found 2026-12-18): reordering the same pool moves scores, and any extra card dilutes draws.
//   - score = ratio of geometric-mean Vitality against a baseline OF THE SAME SIZE: original + Inert padding.
//   - band  = scores of 8 reorderings of that padded baseline: effects inside the band are not distinguishable.
import { writeFileSync, mkdirSync } from 'node:fs';
import { ORIGINAL, GROUPS, liveTrees, evaluate, relScore, drawOdds, padded } from './roster.mjs';
import { makeRng } from '../../src/rng.js';

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const SEL = { seeds: range(1, 10) }, ALL = { seeds: range(1, 30) }, FRESH = { seeds: range(31, 50) };
const SEED = 20261218;
const log = (...a) => console.error(new Date().toISOString().slice(11, 19), ...a);
const out = { config: 'doc 11 economy, bots network/farmer/saver/spreader, hand 3 drawn with replacement; selection seeds 1-10, report 1-30, retest 31-50',
  seed: SEED, bands: {}, rows: [] };
const live = liveTrees();
out.liveInPools = live.length;

const bases = new Map();
function base(n, opt = ALL) {
  const k = `${n}|${opt.seeds[0]}`;
  if (!bases.has(k)) {
    const b = evaluate(padded(n), opt);
    bases.set(k, b);
    if (opt === ALL) {
      const r = makeRng(SEED + n), sc = [];
      for (let i = 0; i < 8; i++) sc.push(relScore(evaluate(r.shuffle(padded(n)), opt), b));
      out.bands[n] = [Math.min(...sc), Math.max(...sc)];
      log('band', n, out.bands[n].map((x) => x.toFixed(3)).join('..'));
    }
  }
  return bases.get(k);
}
const strip = (ev) => ({ perBot: ev.perBot, peak: ev.peak, capHits: ev.capHits, runaways: ev.runaways, effective: ev.effective, top: ev.top, topShare: ev.topShare, gain: ev.gain, planted: ev.planted });
function row(group, label, pool, opt = ALL, extra = {}) {
  const ev = evaluate(pool, opt);
  const b = base(pool.length, opt);
  const r = { group, label, size: pool.length, drawOdds: drawOdds(pool.length), score: relScore(ev, b),
    scoreVsOriginal: relScore(ev, base(11, opt)), ...strip(ev), trees: pool.map((t) => t.name), ...extra };
  out.rows.push(r);
  log(group, label, 'score', r.score.toFixed(3), 'vsOrig', r.scoreVsOriginal.toFixed(3), 'eff', ev.effective.toFixed(2), 'runaway', ev.runaways, 'top', ev.top, (ev.topShare * 100).toFixed(0) + '%');
  return r;
}

const A = ORIGINAL();
row('A', 'original 11', A);
for (const [g, t] of Object.entries(GROUPS)) row('B', `+${g}`, [...A, t]);
const Ball = [...A, ...Object.values(GROUPS)];
row('B', '+G1-G5', Ball);

const rng = makeRng(SEED);
for (const k of [1, 5]) for (let i = 0; i < 10; i++) {
  const add = rng.shuffle(live).slice(0, k).map((c) => c.tree);
  row('C', `+${k} random #${i + 1}`, [...A, ...add], ALL, { texts: add.map((t) => live.find((c) => c.tree.name === t.name).text) });
}

// D: stratified screen, single additions against the 12-card padded baseline on selection seeds.
const classes = new Map();
for (const c of live) { const k = `${c.hears.join('/') || 'aura'}|${c.emits.join('/')}|${c.outputs.join('/')}`; (classes.get(k) ?? classes.set(k, []).get(k)).push(c); }
const sr = makeRng(SEED + 1);
const cands = [];
for (const [k, list] of classes) for (const c of sr.shuffle(list).slice(0, 6)) cands.push({ name: c.tree.name, cls: k, text: c.text, tree: c.tree });
for (const [g, t] of Object.entries(GROUPS)) cands.push({ name: t.name, cls: g, text: g, tree: t });
const b12 = base(12, SEL);
for (const c of cands) { const ev = evaluate([...A, c.tree], SEL); Object.assign(c, { score: relScore(ev, b12), effective: ev.effective, topShare: ev.topShare }); }
cands.sort((a, b) => b.score - a.score);
out.screen = cands.map(({ tree, ...r }) => r);
log('screened', cands.length, 'classes', classes.size);

// Greedy forward selection, fixed steps; each step compared against the padded baseline of its size.
// Pool: top 20 by single score + the 10 lowest (trees useless alone may pay in a group).
function greedy(start, pool, steps) {
  const cur = [...start], path = [];
  for (let s = 0; s < steps; s++) {
    const n = cur.length + 1, b = base(n, SEL);
    let best = null;
    for (const c of pool) {
      if (cur.some((t) => t.name === c.name)) continue;
      const sc = relScore(evaluate([...cur, c.tree], SEL), b);
      if (!best || sc > best.sc) best = { c, sc };
    }
    cur.push(best.c.tree);
    path.push({ add: best.c.name, text: best.c.text, single: best.c.score, score: best.sc });
    log('greedy', n, best.c.name, best.sc.toFixed(3), best.c.text);
  }
  return { cur, path };
}
const gPool = [...cands.slice(0, 20), ...cands.slice(-10)];
const D = greedy(A, gPool, 5);
for (let k = 1; k <= 5; k++) row('D', `original + greedy ${k}`, D.cur.slice(0, 11 + k), ALL, { path: D.path.slice(0, k) });
row('D', 'original + greedy 5, fresh seeds', D.cur, FRESH);

// E: random 11-sets vs original (same size), and a greedy 11-set built from the screen without originals.
const er = makeRng(SEED + 2);
for (let i = 0; i < 10; i++) { const picks = er.shuffle(live).slice(0, 11); row('E', `random 11 #${i + 1}`, picks.map((c) => c.tree), ALL, { texts: picks.map((c) => c.text) }); }
function greedyNew(pool, size) {
  const cur = [], path = [], b = base(11, SEL);
  for (let s = 0; s < size; s++) {
    let best = null;
    for (const c of pool) {
      if (cur.some((t) => t.name === c.name)) continue;
      const sc = relScore(evaluate([...cur, c.tree], SEL), b);
      if (!best || sc > best.sc) best = { c, sc };
    }
    cur.push(best.c.tree); path.push({ add: best.c.name, text: best.c.text, score: best.sc });
    log('greedyNew', s + 1, best.c.name, best.sc.toFixed(3));
  }
  return { cur, path };
}
const E = greedyNew(cands.slice(0, 30), 11);
row('E', 'greedy new 11', E.cur, ALL, { path: E.path });
row('E', 'greedy new 11, fresh seeds', E.cur, FRESH);

// Leave one out: drop the top Vitality contributor, keep size with one Inert.
for (const [label, pool] of [['A original', A], ['B +G1-G5', Ball], ['D greedy 5', D.cur], ['E greedy new', E.cur]]) {
  const r = out.rows.find((x) => x.trees.join() === pool.map((t) => t.name).join() && x.label.indexOf('fresh') < 0);
  const without = pool.filter((t) => t.name !== r.top);
  if (without.length === pool.length) continue;
  row('LOO', `${label} minus ${r.top}`, [...without, { ...padded(12)[11], name: 'InertLOO' }]);
}
mkdirSync('results', { recursive: true });
writeFileSync('results/priority.json', JSON.stringify(out, null, 1));
log('done');
