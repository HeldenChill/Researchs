// What does the new Linden do? A hub since 2026-12-26: trees in its 3x3 breed with each other.
//   node hub.mjs play     what is missing, node hub.mjs report   prints Markdown
// hub = the set of today. silent = the same with a Linden that does nothing. old = the games of evidence/sandbox.jsonl, before the hub,
// so old against hub shows Linden, the plus shape and 2 years of rest together. Only silent against hub shows Linden alone.
import os from 'node:os';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { makePacer } from '../dead-paths/pass-1/pacer.mjs';
import { newGame, playJob } from './balance.mjs';
import { mean, steps } from './breed-rule.mjs';
import { newTally, readLog } from './connect.mjs';

const FILE = new URL('./evidence/hub.jsonl', import.meta.url), OLD = new URL('./evidence/sandbox.jsonl', import.meta.url);
const read = (file) => (existsSync(file) ? readFileSync(file, 'utf8').split('\n').flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } }) : []);
const BOTS = ['farmer', 'network'], SEEDS = Array.from({ length: 20 }, (_, i) => i + 1), key = (r) => `${r.side}|${r.bot}|${r.seed}`;

if (process.argv[2] === 'play') {
  os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
  const done = new Set(read(FILE).map(key)), pacer = makePacer(), from = performance.now();
  let n = 0;
  for (const seed of SEEDS) for (const bot of BOTS) for (const side of ['hub', 'silent']) {
    if (done.has(key({ side, bot, seed }))) continue;
    const t = newTally();
    let plantings = 0;
    const r = await playJob({ set: 'groups', bot, seed, ...(side === 'silent' && { silent: 'Linden' }) }, pacer, (s) => { readLog(t, s.chainLog); plantings = s.stats.placements; }, newGame);
    appendFileSync(FILE, `${JSON.stringify({ side, bot, seed, vitality: r.vitality, births: r.births, plantings, chains: t.chains, made: r.made, stopped: !!r.stopped })}\n`);
    n++;
  }
  await pacer.finish();
  console.log(`${n} games, ${Math.round((performance.now() - from) / 1000)} s, CPU ${JSON.stringify(pacer.report())}`);
} else {
  const rows = [...read(FILE), ...read(OLD).filter((r) => r.set === '' && r.seed <= 20).map((r) => ({ ...r, side: 'old' }))];
  const f = (x, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : '-');
  console.log('| bot | side | games, cut | births | plantings | chains of 3+ | chains of 4+ |\n|---|---|---|---|---|---|---|');
  for (const bot of BOTS) for (const side of ['old', 'silent', 'hub']) {
    const l = rows.filter((r) => r.bot === bot && r.side === side), m = (g) => f(mean(l.map(g)));
    console.log(`| ${bot} | ${side} | ${l.length}, ${l.filter((r) => r.stopped).length} | ${m((r) => r.births)} | ${m((r) => r.plantings)} | ${m(steps(3))} | ${m(steps(4))} |`);
  }
  console.log('\n| bot | score of hub against | seeds | mean ratio, 95% | hub higher in |\n|---|---|---|---|---|');
  for (const bot of BOTS) for (const side of ['old', 'silent']) {
    const by = new Map(rows.filter((r) => r.bot === bot && r.side === side && !r.stopped).map((r) => [r.seed, r]));
    const logs = rows.filter((r) => r.bot === bot && r.side === 'hub' && !r.stopped && by.has(r.seed)).map((r) => Math.log(Math.max(1, r.vitality) / Math.max(1, by.get(r.seed).vitality)));
    const m = mean(logs), half = 2.09 * Math.sqrt(mean(logs.map((x) => (x - m) ** 2)) / (logs.length - 1)); // 2.09: Student for 20 seeds
    console.log(`| ${bot} | ${side} | ${logs.length} | × ${f(Math.exp(m), 2)} (${f(Math.exp(m - half), 2)} to ${f(Math.exp(m + half), 2)}) | ${logs.filter((x) => x > 0).length} |`);
  }
}
