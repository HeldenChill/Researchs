// CLI and sweep: node src/run.js --seeds N --out DIR [--weeks 80]
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { allRows } from './rows/index.js';
import { customRows } from './rows/custom.js';
import { makeIsland } from './island.js';
import { cloneState, cellAt } from './state.js';
import { terrainOf } from './words.js';
import { playWeek } from './week.js';
import { drawHand, greedyEval, randomAgent } from './agents.js';
import { weekRecord, summarize, cascadeBestVsRandom, randomRuns, parameterKinds, median } from './measures.js';

export const ALL_COMBOS = [
  { cq7: 'atRun', cq8: 'pushAll' }, { cq7: 'atRun', cq8: 'resolveEach' },
  { cq7: 'atWeekEnd', cq8: 'pushAll' }, { cq7: 'atWeekEnd', cq8: 'resolveEach' },
];
export const THRESHOLDS = { chain: 0.3, activate: 0.3, i6: 3, branchingMin: 0.7, capSaturationFail: 0.5 };

export function closedVerdict(rows) {
  return rows.length === 0 ? 'closed: every row ran from words and parameters alone' : `not closed: ${rows.length} row(s) need code outside the words (${rows.map((r) => r.name).join(', ')})`;
}

function freeLandShare(s) {
  let land = 0, free = 0;
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    if (!['ground', 'sand'].includes(terrainOf(s, x, y))) continue;
    land++;
    const c = cellAt(s, x, y);
    if (!c.top && !c.base) free++;
  }
  return land ? free / land : 0;
}

function runGroup({ seeds, weeks, w, h, variant, combo, grower }, onSeed = null) {
  const records = [], cascades = [];
  let guardFailures = 0, runsPerWeekMax = 0;
  const free = [];
  for (let seed = 1; seed <= seeds; seed++) {
    const s = makeIsland({ w, h, seed, variant, switches: combo });
    for (let i = 0; i < weeks; i++) {
      const hand = drawHand(s);
      const mid = s.week >= 25 && s.week <= 48;
      let move, cascade = null;
      if (grower === 'greedy') {
        const ev = greedyEval(s, hand);
        move = ev ? ev.move : null;
        if (ev && mid) cascade = { best: ev.runs, random: randomRuns(s, hand, ev.seed) };
      } else {
        if (mid) cascade = cascadeBestVsRandom(s, hand);
        move = randomAgent(s, hand);
      }
      const before = cloneState(s);
      const result = playWeek(s, move);
      records.push(weekRecord(before, move, result));
      if (!result.terminated) guardFailures++;
      runsPerWeekMax = Math.max(runsPerWeekMax, result.runs.length);
      if (cascade && cascade.random != null) cascades.push(cascade);
    }
    free.push(freeLandShare(s));
    if (onSeed) onSeed(seed, seeds);
  }
  return { variant, ...combo, grower, summary: summarize(records, cascades), runsPerWeekMax, guardFailures, freeLandMedian: median(free) };
}

function aggregate(groups, pick, pass, rule) {
  const values = groups.map(pick);
  if (values.some((v) => v == null)) return { verdict: 'NO DATA', rule, values };
  const ok = values.filter(pass).length;
  return { verdict: ok === values.length ? 'PASS' : ok === 0 ? 'FAIL' : 'MIXED', rule, values };
}

function planGroups({ seeds = 50, weeks = 80, w = 16, h = 16, variants = ['dense', 'sparse'], combos = ALL_COMBOS }) {
  const tasks = [];
  for (const variant of variants) for (const combo of combos) for (const grower of ['greedy', 'random'])
    tasks.push({ seeds, weeks, w, h, variant, combo, grower });
  return tasks;
}

function assemble(opts, groups, t0) {
  const { seeds = 50, weeks = 80, w = 16, h = 16, variants = ['dense', 'sparse'], combos = ALL_COMBOS } = opts;
  const primary = groups.filter((g) => g.grower === 'greedy');
  const T = THRESHOLDS;
  const verdicts = {
    customRows: closedVerdict(customRows),
    chainShare: aggregate(primary, (g) => g.summary.chain, (v) => v >= T.chain, `median chain share >= ${T.chain} at weeks 25 to 48`),
    activateShare: aggregate(primary, (g) => g.summary.activate, (v) => v >= T.activate, `median activate share >= ${T.activate} at weeks 25 to 48`),
    i6: aggregate(primary, (g) => g.summary.i6.ratio, (v) => v >= T.i6, `median best / max(median random, 1) >= ${T.i6}`),
    branching: aggregate(primary, (g) => g.summary.branching, (v) => v >= T.branchingMin, `median branching ratio >= ${T.branchingMin} (lower bound only)`),
    capSaturation: aggregate(primary, (g) => g.summary.capSaturationLate, (v) => v < T.capSaturationFail, `median share of runnable buildings at cap < ${T.capSaturationFail} at weeks 57 to 80`),
    guard: { verdict: groups.every((g) => g.guardFailures === 0) ? 'PASS' : 'FAIL', rule: 'no week hit the 100000 run guard', values: groups.map((g) => g.guardFailures) },
  };
  const a = verdicts.activateShare.verdict, c = verdicts.chainShare.verdict;
  verdicts.depthInChains = a === 'PASS' ? 'supported: activate share alone clears the bar'
    : c === 'PASS' ? 'not supported: total passes but activate alone does not, so mostly signal reactions'
    : a === 'NO DATA' ? 'NO DATA' : 'not supported: chain share below the bar or mixed';
  return {
    config: { w, h, weeks, seeds, variants, combos, hand: '3 uniform over the 27', enchant: 1, thresholds: T },
    customRows, parameterKinds: parameterKinds(allRows), groups, verdicts,
    sample: { seeds, note: seeds < 200 ? `fewer than the registered 200 seeds per group (${seeds})` : 'as registered' },
    elapsedMs: Date.now() - t0,
  };
}

export function runSweep(opts = {}) {
  const t0 = Date.now();
  return assemble(opts, planGroups(opts).map((t) => runGroup(t)), t0);
}

// Same report, one worker thread per group task. Groups are independent and seeded, so results match runSweep.
export async function runSweepParallel(opts = {}, threads = Math.max(1, os.cpus().length - 2)) {
  const t0 = Date.now();
  const tasks = planGroups(opts);
  const out = new Array(tasks.length);
  const order = tasks.map((t, i) => i).sort((x, y) => (tasks[y].grower === 'greedy') - (tasks[x].grower === 'greedy')); // heavy first
  let next = 0, doneCount = 0, failed = null;
  const live = new Set();
  const lane = async () => {
    while (next < order.length && !failed) {
      const i = order[next++];
      const t1 = Date.now();
      const name = `${tasks[i].variant} ${tasks[i].combo.cq7}/${tasks[i].combo.cq8} ${tasks[i].grower}`;
      try {
        out[i] = await new Promise((resolve, reject) => {
          const wk = new Worker(new URL(import.meta.url), { workerData: { task: tasks[i] } });
          live.add(wk);
          let got = false;
          wk.on('message', (m) => {
            if (m.type === 'seed') { if (opts.progress) opts.progress(`  ${name}: seed ${m.seed}/${m.seeds} (${Math.round((Date.now() - t1) / 1000)} s)`); return; }
            got = true; resolve(m.result);
          });
          wk.once('error', reject);
          // A worker that dies without a message (out of memory, crash) would otherwise hang the sweep.
          wk.once('exit', (code) => { live.delete(wk); if (!got) reject(new Error(`worker for ${name} exited with code ${code} before reporting`)); });
        });
      } catch (err) {
        failed = err;
        for (const wk of live) wk.terminate();
        throw err;
      }
      if (opts.progress) opts.progress(`group ${++doneCount}/${tasks.length} done: ${tasks[i].variant} ${tasks[i].combo.cq7}/${tasks[i].combo.cq8} ${tasks[i].grower} in ${Math.round((Date.now() - t1) / 1000)} s`);
    }
  };
  await Promise.all(Array.from({ length: Math.min(threads, tasks.length) }, lane));
  return assemble(opts, out, t0);
}

const f = (v) => (v == null ? 'n/a' : typeof v === 'number' ? Math.round(v * 1000) / 1000 : v);

export function renderMarkdown(r) {
  const L = [];
  L.push('# Combolands chain-slice simulator report', '', `Seeds per group: ${r.sample.seeds} (${r.sample.note}). Weeks: ${r.config.weeks}. Elapsed: ${Math.round(r.elapsedMs / 1000)} s.`, '');
  L.push('## Words', '', r.verdicts.customRows, '', `Rows outside the words: ${r.customRows.map((c) => `${c.name} (${c.missing})`).join('; ') || 'none'}.`, '', `Parameter kinds used (${r.parameterKinds.length}): ${r.parameterKinds.join(', ')}.`, '');
  L.push('## Verdicts (greedy-grown layouts, all variant and switch groups)', '', '| Test | Verdict | Rule | Values |', '|---|---|---|---|');
  for (const k of ['chainShare', 'activateShare', 'i6', 'branching', 'capSaturation', 'guard']) {
    const v = r.verdicts[k];
    L.push(`| ${k} | **${v.verdict}** | ${v.rule} | ${v.values.map(f).join(', ')} |`);
  }
  L.push('', `Depth in chains: ${r.verdicts.depthInChains}.`, '');
  L.push('## Groups', '', '| Variant | CQ-7 | CQ-8 | Grown by | Chain | Activate | Signal | Other | Best runs | Random runs | I6 ratio | m | Cap share late | Max runs/week | Guard fails | Free land |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const g of r.groups) {
    const x = g.summary;
    L.push(`| ${g.variant} | ${g.cq7} | ${g.cq8} | ${g.grower} | ${f(x.chain)} | ${f(x.activate)} | ${f(x.signal)} | ${f(x.other)} | ${f(x.i6.best)} | ${f(x.i6.random)} | ${f(x.i6.ratio)} | ${f(x.branching)} | ${f(x.capSaturationLate)} | ${g.runsPerWeekMax} | ${g.guardFailures} | ${f(g.freeLandMedian)} |`);
  }
  return L.join('\n') + '\n';
}

if (!isMainThread && workerData?.task) {
  const result = runGroup(workerData.task, (seed, seeds) => parentPort.postMessage({ type: 'seed', seed, seeds }));
  parentPort.postMessage({ type: 'done', result });
}

async function main() {
  const arg = (name, def) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1] : def; };
  const out = arg('out', 'out');
  fs.mkdirSync(out, { recursive: true });
  const logFile = path.join(out, 'progress.log');
  fs.writeFileSync(logFile, '');
  const stamp = () => new Date().toISOString().slice(11, 19);
  const progress = (m) => { const line = `${stamp()} ${m}`; console.log(line); fs.appendFileSync(logFile, line + '\n'); };
  const opts = { seeds: Number(arg('seeds', 50)), weeks: Number(arg('weeks', 80)), progress };
  const threads = Number(arg('threads', Math.max(1, os.cpus().length - 2)));
  const report = threads > 1 ? await runSweepParallel(opts, threads) : runSweep(opts);
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(path.join(out, 'report.md'), renderMarkdown(report));
  console.log(`wrote ${out}/report.md in ${Math.round(report.elapsedMs / 1000)} s`);
}
if (isMainThread && process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch((err) => { console.error(err); process.exit(1); });
