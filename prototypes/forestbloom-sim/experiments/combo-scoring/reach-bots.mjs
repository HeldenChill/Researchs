// Normal play check: 4 bots, 4 configurations, seeds 1-10, lifeScale 1-3, 12 x 12, 20 years. Pooled scoring.
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { mkdirSync, writeFileSync } from 'node:fs';
import { CONFIGS, cfgOf, reactionsOf, med } from './reach-lib.mjs';
import { runEconomyGame } from './srcx/economy-run.js';
import { BOTS } from './srcx/bots.js';
function work(t) {
  try {
    let st; const g = runEconomyGame(t.seed, cfgOf(t.config, { lifeScale: t.life, ...(t.local ? { localListen: true } : {}) }), (s) => { st = s; BOTS[t.bot](s); });
    const rs = reactionsOf(st.chainLog), V = rs.reduce((a, r) => a + r.V, 0), pl = rs.filter((r) => r.player);
    const top = pl.reduce((a, r) => (r.V > a.V ? r : a), { V: 0, depth: 0, tail: 0 });
    const sh = (f) => rs.filter(f).reduce((a, r) => a + r.V, 0) / (V || 1);
    return { ...t, V, player: sh((r) => r.player), top: top.V, topDepth: top.depth, topTail: top.tail, two: sh((r) => r.depth <= 2), five: sh((r) => r.depth >= 5), tail: rs.reduce((a, r) => a + r.V * r.tail, 0) / (V || 1), elder: rs.reduce((a, r) => a + r.V * r.elderShare, 0) / (V || 1), caps: g.waveCapHits, waves: g.maxWaves, trees: g.treesAtEnd };
  } catch (e) { return { ...t, error: String(e) }; }
}
if (!isMainThread) parentPort.on('message', ({ i, t }) => parentPort.postMessage({ i, o: work(t) }));
else {
  const { pool } = await import('./reach-search.mjs');
  const tasks = [], local = process.argv[2] === 'local'; // local = adjacent-only listening
  for (const life of [3, 2, 1]) for (const bot of ['farmer', 'network', 'spreader', 'saver']) for (const config of Object.keys(CONFIGS)) for (let seed = 1; seed <= 10; seed++) tasks.push({ life, bot, config, seed, local });
  const out = await pool(tasks, import.meta.url);
  mkdirSync('reach-results', { recursive: true }); writeFileSync(`reach-results/bots${local ? '-local' : ''}.json`, JSON.stringify(out));
  const f = (x) => Math.round(x).toLocaleString('en-US'), p = (x) => (100 * x).toFixed(0) + '%';
  for (const life of [1, 2, 3]) for (const bot of ['farmer', 'network', 'spreader', 'saver']) for (const config of Object.keys(CONFIGS)) {
    const all = out.filter((o) => o.life === life && o.bot === bot && o.config === config), g = all.filter((o) => !o.error), M = (k) => med(g.map((o) => o[k]));
    console.log(`x${life} ${bot} ${config} | n ${g.length} fail ${all.length - g.length} caps ${g.reduce((a, o) => a + o.caps, 0)} waves ${Math.max(...g.map((o) => o.waves))} | V med ${f(M('V'))} min ${f(Math.min(...g.map((o) => o.V)))} max ${f(Math.max(...g.map((o) => o.V)))} | planted ${p(M('player'))} top ${f(M('top'))} depth ${M('topDepth')} | 2-step ${p(M('two'))} 5+ ${p(M('five'))} tail ${p(M('tail'))} elder ${p(M('elder'))}`);
  }
}
