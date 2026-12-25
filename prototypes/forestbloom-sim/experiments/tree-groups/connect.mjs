// What does a tree connect? Replays games of balance.mjs and reads who woke whom (owner 2026-12-25: a tree's effect is
// Its games were played at commit adb39a4, before the life repair and before Cypress heard births. To play them again, check out that commit.
// not only its points, but its connecting ability too). Every replay must give the saved Vitality, else it stops.
//   node connect.mjs   replays     node connect-report.mjs   prints the tables
//
// Measures, fixed before the first run. A fire = one tree acting once. A chain = all fires linked by waking.
//   points    Vitality from its own points, after all multiplication in the chain
//   carried   Vitality from trees it woke, directly or further down, that passed through it
//   wakes     trees it woke directly, per fire
//   only way  fires below it that no other tree would have started, per fire
//   chain effect: the same games with its rule silent. How many fires, long chains (3 steps or more), plantings are left?
// Predictions, written before the first run:
//   1. Aspen carries most points. 2. Fig opens most long chains, since only it joins the "activate" trees to the "death" trees.
//   3. Cypress connects nothing: it only ends chains. 4. Linden wakes nobody: no tree hears a birth.
import os from 'node:os';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GROUP_PRESETS } from '../../src/presets.js';
import { makePacer } from '../dead-paths/pass-1/pacer.mjs';
import { PARTS, keyOf, playJob } from './balance.mjs';

const EMITS = { activate: 'activate', remove: 'death', 'create child': 'birth' }; // removing a dead tree emits 'remove' instead. What always holds never acts, so the hub Linden emits nothing
export const emitted = ({ when, filter, do: [d] }) => (when.always ? undefined : d.to === 'lifespan' ? 'death' : filter?.tags.includes('deadwood') && d.op === 'remove' ? 'remove' : EMITS[d.verb === 'change' ? d.op : d.verb]);
export function canWake() {
  const out = {};
  for (const { name, rules: [r] } of GROUP_PRESETS) {
    const event = emitted(r);
    out[name] = event ? GROUP_PRESETS.filter(({ rules: [o] }) => (event === 'activate' ? o.when.every || o.when.on === 'activate' : o.when.on === event)).map((p) => p.name) : [];
  }
  return out;
}

const kindOf = (name) => (name.includes(' x ') ? 'hybrid' : name);
const bump = (o, k, x = 1) => { o[k] = (o[k] ?? 0) + x; };
export const newTally = () => ({ kinds: {}, chains: {}, links: {}, fires: 0, wokenFires: 0, biggest: 0 });

// Wakers stand before the fires they wake.
export function readLog(t, log) {
  const mult = new Map(), chainOf = new Map(), kids = new Map();
  for (const e of log) {
    mult.set(e, e.own * (e.wakers.length ? e.wakers.reduce((a, w) => a + mult.get(w), 0) : 1));
    const k = (t.kinds[kindOf(e.name)] ??= { fires: 0, woken: 0, wakes: 0, onlyWay: 0, points: 0, carried: 0 });
    k.fires++; t.fires++;
    if (e.wakers.length) { k.woken++; t.wokenFires++; }
    k.points += e.base * mult.get(e); k.carried += (e.absorbed ?? 0) * mult.get(e);
    kids.set(e, []);
    let chain = null;
    for (const w of e.wakers) {
      kids.get(w).push(e); t.kinds[kindOf(w.name)].wakes++; bump(t.links, `${kindOf(w.name)} > ${kindOf(e.name)}`);
      const c = chainOf.get(w);
      if (chain && c !== chain) for (const x of c) { chain.push(x); chainOf.set(x, chain); } else chain = c;
    }
    chain ??= []; chain.push(e); chainOf.set(e, chain);
  }
  for (const e of log) if (kids.get(e).length) { // fires lost when e is taken out
    const lost = new Set([e]), queue = [...kids.get(e)];
    for (const x of queue) if (!lost.has(x) && x.wakers.every((w) => lost.has(w))) { lost.add(x); queue.push(...kids.get(x)); }
    t.kinds[kindOf(e.name)].onlyWay += lost.size - 1;
  }
  for (const c of new Set(chainOf.values())) { bump(t.chains, Math.max(...c.map((e) => e.wave))); t.biggest = Math.max(t.biggest, c.length); }
}

const FILE = fileURLToPath(new URL('./evidence/connect.jsonl', import.meta.url));
const read = (f) => (existsSync(f) ? readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const saved = () => new Map(Object.keys(PARTS).flatMap((p) => read(fileURLToPath(new URL(`./evidence/${p}.jsonl`, import.meta.url)))).map((r) => [keyOf(r), r]));
const JOBS = [...PARTS['bots-new'], ...PARTS['mute-trees'], ...PARTS['scorer-new']];

async function play(pacer) {
  const old = saved(), done = new Set(read(FILE).map(keyOf));
  for (const j of JOBS) {
    if (done.has(keyOf(j)) || old.get(keyOf(j)).stopped) continue;
    const t = newTally(); let placements = 0;
    const r = await playJob(j, pacer, (s) => { readLog(t, s.chainLog); placements = s.stats.placements; });
    if (r.vitality !== old.get(keyOf(j)).vitality) throw new Error(`not the same game: ${keyOf(j)}`);
    appendFileSync(FILE, `${JSON.stringify({ ...j, vitality: r.vitality, births: r.births, placements, ...t })}\n`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
  const pacer = makePacer();
  try { await play(pacer); await pacer.finish(); console.log('replayed', read(FILE).length); } finally { console.log('CPU', JSON.stringify(pacer.report())); }
}
