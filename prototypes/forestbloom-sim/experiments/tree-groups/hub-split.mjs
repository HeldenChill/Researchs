// Which of the three breeding rules of 2026-12-26 cuts the chains? All 8 mixes of old and new.
//   node hub-split.mjs play     what is missing, node hub-split.mjs report   prints Markdown
// A side is three letters: L = old Linden (a child with its oldest neighbour every 2 years, also when woken), S = breeding in a square, R = 3 years of rest.
// W = the hub of today that also breeds one pair at once when it is woken, grown and rested trees only, itself included.
// V = the same, but pairs that only the hub joins do not breed at the year's end, they wait until it is woken. Added after W: at a year's end every
// ready pair of the region breeds, so with W hardly anybody is ready when Linden is woken.
// Fixed before the first game of W. It passes when, for both bots: the gain in chains of 3+ against today lies above 0 with its whole interval,
// births at most x 1.25 of today, score x 0.8 to x 3 of today.
// A dot is the rule of today. So "..." is today and "LSR" the set before, which must replay the games of evidence/sandbox.jsonl.
import os from 'node:os';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { REACTION_PRESETS } from '../../src/presets.js';
import { TIMED } from '../../src/merge.js';
import { makePacer } from '../dead-paths/pass-1/pacer.mjs';
import { newGame, playJob } from './balance.mjs';
import { mean, steps } from './breed-rule.mjs';
import { newTally, readLog } from './connect.mjs';

const FILE = new URL('./evidence/hub-split.jsonl', import.meta.url), OLD = new URL('./evidence/sandbox.jsonl', import.meta.url);
const read = (file) => (existsSync(file) ? readFileSync(file, 'utf8').split('\n').flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } }) : []);
const BOTS = ['farmer', 'network'], SEEDS = Array.from({ length: 60 }, (_, i) => i + 1), NAMES = ['Linden', 'shape', 'rest'];
const SIDES = Array.from({ length: 8 }, (_, n) => [...'LSR'].map((c, i) => ((n >> i) & 1 ? c : '.')).join(''));
const key = (r) => `${r.side}|${r.bot}|${r.seed}`;

function mixed({ side, ...job }) {
  const s = newGame({ ...job, ...(side[0] === 'L' && { recipes: ['birth', TIMED] }) });
  if (side[0] === 'L') s.pool.find((g) => g.name === 'Linden').rules = structuredClone(REACTION_PRESETS.find((p) => p.name === 'Linden').rules);
  if (side[0] === 'W') s.cfg.hubWakes = true;
  if (side[0] === 'V') s.cfg.hubWakes = 'only';
  if (side[1] === 'S') s.cfg.breedShape = 'square';
  if (side[2] === 'R') { s.cfg.breedRest = 3; for (const g of s.pool) g.breedCooldown = 3; }
  return s;
}

if (process.argv[2] === 'play') {
  os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
  const done = new Set(read(FILE).map(key)), pacer = makePacer(), from = performance.now();
  let n = 0;
  for (const seed of SEEDS) for (const bot of BOTS) for (const side of [...SIDES, 'W..', 'V..']) {
    if (done.has(key({ side, bot, seed }))) continue;
    const t = newTally();
    let plantings = 0;
    const r = await playJob({ set: 'groups', bot, seed, side }, pacer, (s) => { readLog(t, s.chainLog); plantings = s.stats.placements; }, mixed);
    appendFileSync(FILE, `${JSON.stringify({ side, bot, seed, vitality: r.vitality, births: r.births, plantings, chains: t.chains, links: t.links, stopped: !!r.stopped })}\n`);
    n++;
  }
  await pacer.finish();
  console.log(`${n} games, ${Math.round((performance.now() - from) / 1000)} s, CPU ${JSON.stringify(pacer.report())}`);
} else {
  const rows = read(FILE), at = new Map(rows.map((r) => [key(r), r])), old = read(OLD).filter((r) => r.set === '' && r.seed <= 20);
  const same = old.filter((r) => { const x = at.get(key({ ...r, side: 'LSR' })); return x && x.vitality === r.vitality && JSON.stringify(x.chains) === JSON.stringify(r.chains); }).length;
  console.log(`Saved games before the hub that LSR replays exactly: ${same} of ${old.length}. Games cut: ${rows.filter((r) => r.stopped).length}.\n`);
  console.log('| bot | Linden | shape | rest | births | plantings | chains of 3+ | of 4+ | 3+ per 100 plantings |\n|---|---|---|---|---|---|---|---|---|');
  for (const bot of BOTS) for (const side of SIDES) {
    const l = rows.filter((r) => r.bot === bot && r.side === side), m = (g) => mean(l.map(g));
    console.log(`| ${bot} | ${[...side].map((c) => (c === '.' ? 'new' : '**old**')).join(' | ')} | ${m((r) => r.births).toFixed(1)} | ${m((r) => r.plantings).toFixed(0)} | ${m(steps(3)).toFixed(1)} | ${m(steps(4)).toFixed(2)} | ${(100 * m(steps(3)) / m((r) => r.plantings)).toFixed(1)} |`);
  }
  // One rule put back, alone (from today) and with the other two already old. Difference in chains of 3+ per game, seed by seed.
  const gap = (bot, a, b) => { const d = SEEDS.map((seed) => steps(3)(at.get(key({ side: b, bot, seed }))) - steps(3)(at.get(key({ side: a, bot, seed })))), m = mean(d); return [m, 2 * Math.sqrt(mean(d.map((x) => (x - m) ** 2)) / (d.length - 1))]; };
  const put = (side, i, c) => side.slice(0, i) + c + side.slice(i + 1), say = ([m, h]) => `${m > 0 ? '+' : ''}${m.toFixed(1)} (${(m - h).toFixed(1)} to ${(m + h).toFixed(1)})`;
  console.log('\n| bot | rule put back | chains of 3+ gained, alone | with the other two old | mean over all four mixes |\n|---|---|---|---|---|');
  for (const bot of BOTS) NAMES.forEach((name, i) => {
    const c = 'LSR'[i], all = SIDES.filter((s) => s[i] === '.').map((s) => gap(bot, s, put(s, i, c))[0]);
    console.log(`| ${bot} | ${name} | ${say(gap(bot, '...', put('...', i, c)))} | ${say(gap(bot, put('LSR', i, '.'), 'LSR'))} | ${mean(all).toFixed(1)} |`);
  });
  console.log('\n| bot | side | woken hub against today | births | score, 95% | chains of 3+ | of 4+ | passes |\n|---|---|---|---|---|---|---|---|');
  for (const bot of BOTS) for (const side of ['W..', 'V..']) {
    const of = (side) => SEEDS.map((seed) => at.get(key({ side, bot, seed }))), [t, w] = [of('...'), of(side)], avg = (l, g) => mean(l.map(g));
    const logs = t.map((r, i) => Math.log(Math.max(1, w[i].vitality) / Math.max(1, r.vitality))), m = mean(logs), h = 2 * Math.sqrt(mean(logs.map((x) => (x - m) ** 2)) / (logs.length - 1));
    const births = avg(w, (r) => r.births) / avg(t, (r) => r.births), g = gap(bot, '...', side), score = Math.exp(m);
    console.log(`| ${bot} | ${side[0]} | plantings ${avg(t, (r) => r.plantings).toFixed(0)} then ${avg(w, (r) => r.plantings).toFixed(0)} | ${avg(t, (r) => r.births).toFixed(1)} then ${avg(w, (r) => r.births).toFixed(1)}, × ${births.toFixed(2)} | × ${score.toFixed(2)} (${Math.exp(m - h).toFixed(2)} to ${Math.exp(m + h).toFixed(2)}) | ${avg(t, steps(3)).toFixed(1)} then ${avg(w, steps(3)).toFixed(1)}, ${say(g)} | ${avg(t, steps(4)).toFixed(2)} then ${avg(w, steps(4)).toFixed(2)} | ${g[0] - g[1] > 0 && births <= 1.25 && score >= 0.8 && score <= 3 ? 'yes' : 'no'} |`);
    const link = (k) => `${k} ${avg(w, (r) => r.links[k] ?? 0).toFixed(1)}`;
    console.log(`<!-- ${bot} ${side[0]}, links a game: ${['Aspen > Linden', 'Walnut > Linden', 'Elder > Linden', 'hybrid > Linden', 'Linden > Cypress', 'Linden > hybrid'].map(link).join(', ')} -->`);
  }
  // Which wakings the chains lost: links per game, today against before.
  for (const bot of BOTS) {
    const per = (side) => { const l = rows.filter((r) => r.bot === bot && r.side === side), o = {}; for (const r of l) for (const [k, n] of Object.entries(r.links)) o[k] = (o[k] ?? 0) + n / l.length; return o; };
    const a = per('LSR'), b = per('...'), diff = [...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, a[k] ?? 0, b[k] ?? 0]).sort((x, y) => (x[2] - x[1]) - (y[2] - y[1])).slice(0, 8);
    console.log(`\n${bot}, links lost per game, before then today: ${diff.map(([k, x, y]) => `${k} ${x.toFixed(1)} then ${y.toFixed(1)}`).join(', ')}`);
  }
}
