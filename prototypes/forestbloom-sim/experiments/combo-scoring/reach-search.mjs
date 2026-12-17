// Equal-effort search for strong builds. node reach-search.mjs static|legal [iterations] -> reach-results/<mode>.json
// Simulated annealing, two phases: phase 1 from random, phase 2 restarts each configuration from the best
// phase 1 winner of all four configurations, so no configuration misses a layout another one found.
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { mkdirSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import { CONFIGS, NAMES, dealHands, legalRun, staticRun, peak, score, mean, med, fits } from './reach-lib.mjs';
import { makeRng } from './srcx/rng.js';

export const STATIC_BUDGETS = [6, 10, 16, 24, 36].map((n) => ({ n }));
export const LEGAL_BUDGETS = [{ T: 8, P: 8, S: 0 }, { T: 16, P: 20, S: 6 }, { T: 24, P: 34, S: 16 }, { T: 32, P: 48, S: 30 }];
const TRAIN = [101, 102, 103], HOLD = Array.from({ length: 24 }, (_, i) => 9001 + i);
const SIZE = 12;

const rndCell = (r) => ({ x: 2 + r.int(8), y: 2 + r.int(8) });
const nudge = (r, a) => r.next() < 0.3 ? rndCell(r) : { x: Math.min(SIZE - 1, Math.max(0, a.x + r.int(3) - 1)), y: Math.min(SIZE - 1, Math.max(0, a.y + r.int(3) - 1)) };

// static genome: {trees, trig}; legal genome: plan (3 actions per season, some switched off)
const space = {
  static: {
    random(r, b) { const c = r.shuffle(Array.from({ length: 64 }, (_, i) => ({ x: 2 + i % 8, y: 2 + (i >> 3) })));
      return { trees: c.slice(0, b.n).map((p) => ({ n: r.pick(NAMES), ...p })), trig: { n: r.pick(NAMES), ...c[b.n] } }; },
    mutate(g, r) {
      const h = structuredClone(g), all = [...h.trees, h.trig], k = r.next();
      const a = r.pick(all);
      if (k < 0.4) a.n = r.pick(NAMES);
      else if (k < 0.55) { const b = r.pick(all); [a.n, b.n] = [b.n, a.n]; }
      else { const p = nudge(r, a), b = all.find((t) => t.x === p.x && t.y === p.y); if (b) { b.x = a.x; b.y = a.y; } a.x = p.x; a.y = p.y; }
      return h; },
    run: (cfg, g, b, seed, cls, t) => staticRun(cfg, g.trees, g.trig, seed, { extra: t.extra ?? {} }).r,
  },
  legal: {
    random: (r, b) => Array.from({ length: b.T }, () => r.shuffle([0, 1, 2]).map((c) => ({ c, off: r.next() < 0.3, ...rndCell(r) }))),
    mutate(g, r) {
      const h = g.map((q) => q.map((a) => ({ ...a }))), n = 1 + (r.next() < 0.3);
      for (let i = 0; i < n; i++) { const q = r.pick(h), a = r.pick(q), k = r.next();
        if (k < 0.2) a.off = !a.off;
        else if (k < 0.4) { const b = r.pick(q); [a.c, b.c] = [b.c, a.c]; }
        else if (k < 0.5) { const b = r.pick(r.pick(h)); [a.x, a.y, b.x, b.y] = [b.x, b.y, a.x, a.y]; }
        else Object.assign(a, nudge(r, a)); }
      return h; },
    run: (cfg, g, b, seed, cls, t) => peak(legalRun(cfg, g.map((q) => q.filter((a) => !a.off)), dealHands(t.seed, b.T), seed, { maxPlace: b.P, maxSeeds: b.S, extra: t.extra ?? {} }).rs, cls),
  },
};

function work(t) {
  const sp = space[t.mode], r = makeRng(t.seed * 1000 + t.phase);
  const val = (g) => {
    if (t.maxElder !== undefined && g.trees.filter((x) => x.n === 'Elder').length > t.maxElder) return -9;
    // log of the mean over training seeds; unmet class conditions pull the score down
    const rs = TRAIN.map((s) => sp.run(t.config, g, t.b, s, t.cls, t));
    const bad = rs.filter((x) => !(x.V > 0 && fits[t.cls](x)));
    return bad.length ? mean(bad.map((x) => score(x, t.cls))) - bad.length : Math.log(1 + mean(rs.map((x) => x.V)));
  };
  let cur = t.starts ? t.starts.map((g) => [val(g), g]).reduce((a, b) => (b[0] > a[0] ? b : a))[1] : sp.random(r, t.b);
  let cv = val(cur), best = cur, bv = cv;
  const T0 = t.phase === 1 ? 0.6 : 0.2;
  for (let i = 0; i < t.iters; i++) {
    const g = sp.mutate(cur, r), v = val(g), T = T0 * (1 - i / t.iters) + 0.005;
    if (v >= cv || r.next() < Math.exp((v - cv) / T)) { cur = g; cv = v; if (v > bv) { best = g; bv = v; } }
  }
  const hold = HOLD.map((s) => sp.run(t.config, best, t.b, s, t.cls, t)), train = TRAIN.map((s) => sp.run(t.config, best, t.b, s, t.cls, t));
  const { starts, ...id } = t;
  return { ...id, g: best, trainV: mean(train.map((x) => x.V)), met: bv > 0, holdMean: mean(hold.map((x) => x.V)), holdMed: med(hold.map((x) => x.V)), holdMet: hold.filter((x) => x.V > 0 && fits[t.cls](x)).length / HOLD.length,
    ...Object.fromEntries(['P', 'B', 'depth', 'fires', 'tail', 'elderShare', 'remote', 'elders'].map((k) => [k, mean(train.map((x) => x[k]))])), trees: mean(train.map((x) => x.trees.size)) };
}

export function pool(tasks, file, n = Math.max(2, cpus().length - 4)) {
  return new Promise((done, fail) => {
    const out = []; let next = 0, live = 0; const t0 = Date.now();
    const ws = Array.from({ length: Math.min(n, tasks.length) }, () => new Worker(new URL(file)));
    const give = (w) => { if (next < tasks.length) { live++; const i = next++; w.postMessage({ i, t: tasks[i] }); } else w.terminate(); };
    for (const w of ws) { w.on('error', fail); w.on('message', ({ i, o }) => { out[i] = o; live--; if (out.filter(Boolean).length % 50 === 0) console.log(out.filter(Boolean).length, '/', tasks.length, Math.round((Date.now() - t0) / 1000) + 's'); give(w); if (!live && next >= tasks.length) done(out); }); give(w); }
  });
}

if (!isMainThread) parentPort.on('message', ({ i, t }) => parentPort.postMessage({ i, o: work(t) }));
else if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const mode = process.argv[2], iters = Number(process.argv[3] ?? 6000), name = process.argv[4] ?? mode;
  const extra = name.includes('local') ? { localListen: true } : undefined; // diagnostic, not a candidate
  const maxElder = name.includes('elder1') ? 1 : undefined;
  const tasks = [];
  for (const b of mode === 'static' ? STATIC_BUDGETS : LEGAL_BUDGETS) for (const cls of ['wide', 'deep', 'any']) for (let seed = 1; seed <= 6; seed++)
    for (const config of Object.keys(CONFIGS)) tasks.push({ mode, b, cls, seed, config, iters, phase: 1, extra, maxElder });
  tasks.reverse(); // big budgets first
  const p1 = await pool(tasks, import.meta.url);
  const same = (a, t) => a.cls === t.cls && a.seed === t.seed && JSON.stringify(a.b) === JSON.stringify(t.b);
  const p2 = await pool(tasks.map((t) => ({ ...t, phase: 2, starts: p1.filter((a) => same(a, t)).map((a) => a.g) })), import.meta.url);
  mkdirSync('reach-results', { recursive: true });
  writeFileSync(`reach-results/${name}.json`, JSON.stringify({ iters, p1, p2 }));
  for (const b of mode === 'static' ? STATIC_BUDGETS : LEGAL_BUDGETS) for (const cls of ['wide', 'deep', 'any']) {
    console.log(JSON.stringify(b), cls, Object.keys(CONFIGS).map((c) => { const x = p2.filter((a) => a.config === c && a.cls === cls && JSON.stringify(a.b) === JSON.stringify(b)), ok = x.filter((a) => a.met);
      return `${c}: ${ok.length ? `best ${Math.round(Math.max(...ok.map((a) => a.holdMean)))} med ${Math.round(med(x.map((a) => (a.met ? a.holdMean : 0))))} d${med(ok.map((a) => a.depth))}` : 'none'} (${ok.length}/6)`; }).join(' | '));
  }
}
