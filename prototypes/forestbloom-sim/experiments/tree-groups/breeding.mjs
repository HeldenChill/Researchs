// What can breeding build, and what do bred trees do in play? (owner 2026-12-25: one chain, breeding, how stats and traits pass on)
// Its games were played at commit adb39a4, before the life repair and before Cypress heard births. To play them again, check out that commit.
//   node breeding.mjs   Part 1 lists every possible child, no game. Part 2 replays 59 played games, no new game, no changed rule.
import os from 'node:os';
import { readFileSync } from 'node:fs';
import { breed } from '../../src/breed.js';
import { PARTS, keyOf, newGame, playJob } from './balance.mjs';
import { emitted } from './connect.mjs';
import { makePacer } from '../dead-paths/pass-1/pacer.mjs';

const J = JSON.stringify, pct = (a, b) => `${Math.round((100 * a) / b)}%`, bump = (o, k, x = 1) => { o[k] = (o[k] ?? 0) + x; };
const hears = ({ when }) => (when.always ? 'always on' : when.every ? 'timer or woken' : { 'neighbor planted': 'planted', activate: 'woken' }[when.on] ?? when.on);
const road = (r) => `${hears(r)} > ${emitted(r) ?? 'end'}`;
const top = (o, n = 12) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${k} ${v}`).join(', ');

// Part 1. The coins of breed in order: does, whom, when, reach. 0 = first parent.
const child = (a, b, coins) => { let i = 0; return breed(a, b, { next: () => (coins[i++] ?? 0) * 0.9 }, { presetSet: 'groups', mutationChance: 0 }); };
const wish = (a, b, [d, s, w, r]) => { const p = [a, b].map((x) => x.rules[0]), { filter, pick, by } = p[s]; return J([p[w].when, p[r].reach, filter, pick, by, p[d].do]); };
const flat = (r) => J([r.when, r.reach, r.filter, r.pick, r.by, r.do]);
const ALL = Array.from({ length: 16 }, (_, i) => [8, 4, 2, 1].map((b) => (i & b ? 1 : 0)));
const WAYS = { 'today: four coins': ALL, 'does + whom | when + reach': [[0, 0, 1, 1]], 'does + whom + reach | when': [[0, 0, 1, 0]], 'does + reach | when + whom': [[0, 1, 1, 0]], 'does | when + whom + reach': [[0, 1, 1, 1]] };
function list(change) {
  const pool = newGame({ set: 'groups', seed: 1, change }).pool, own = new Set(pool.map((g) => road(g.rules[0]))), heard = new Set(pool.map((g) => g.rules[0].when.on));
  console.log(`\nSet ${change ?? 'today'}: roads of the 14 trees: ${[...own].join('; ')}`);
  for (const [way, coins] of Object.entries(WAYS)) {
    const n = { all: 0, parent: 0, repaired: 0, links: 0, fresh: 0 }, roads = {}, kinds = new Set();
    for (const a of pool) for (const b of pool) if (a !== b) for (const c of coins) {
      const r = child(a, b, c).rules[0], e = emitted(r), k = flat(r);
      n.all++; kinds.add(k);
      if (k === flat(a.rules[0]) || k === flat(b.rules[0])) n.parent++;
      if (k !== wish(a, b, c)) n.repaired++;
      if (e && (e === 'activate' || heard.has(e))) n.links++;
      if (!own.has(road(r))) { n.fresh++; bump(roads, road(r)); }
    }
    console.log(`${way}: ${n.all} cases, ${kinds.size} different sentences, same as a parent ${pct(n.parent, n.all)}, repaired ${pct(n.repaired, n.all)}, can wake others ${pct(n.links, n.all)}, road no tree has ${pct(n.fresh, n.all)}: ${Object.entries(roads).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${(100 * v / n.all).toFixed(1)}%`).join(', ')}`);
  }
}
list(); list('cypress-birth');

// Part 2.
os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
const pacer = makePacer(), saved = new Map(readFileSync(new URL('./evidence/connect.jsonl', import.meta.url), 'utf8').trim().split('\n').map((l) => JSON.parse(l)).map((r) => [keyOf(r), r.vitality]));
const genOf = (name) => Number(name.match(/ g(\d+)$/)?.[1] ?? 0), slot = (g) => (g === 0 ? 'planted kind' : g < 3 ? `gen ${g}` : g < 6 ? 'gen 3 to 5' : 'gen 6+');
for (const [bot, change] of [['farmer'], ['farmer', 'fig-oldest'], ['network'], ['saver']]) {
  const paths = {}, acts = {}, born = {}, bornRoads = {}, pairs = {}, first = { all: 0, linden: 0, sameKind: 0 }, dead = { born: 0, short: 0 }, from = {}, stats = { births: 0, planted: 0, paid: 0 }, fig = { kills: 0, ages: 0, young: 0, blight: 0 };
  for (const j of PARTS['bots-new'].filter((x) => x.bot === bot && saved.has(keyOf(x)))) {
    let last, seen = new Set();
    const r = await playJob({ ...j, change }, pacer, (s) => {
      last = s.stats;
      for (const e of s.chainLog) {
        const g = (acts[slot(genOf(e.name))] ??= { acts: 0, base: 0, wakes: 0, idle: 0 });
        g.acts++; g.base += e.base; for (const w of e.wakers) acts[slot(genOf(w.name))].wakes++;
        if (e.name === 'Strangler Fig' && e.targets.length > e.fizzled.length) { fig.kills++; fig.ages += e.base / 10; if (e.base / 10 <= 3) fig.young++; bump(from, e.origin === 'player' ? 'right after a planting' : 'at year end'); }
        if (e.wave >= 3) { const p = []; for (let x = e; x; x = x.wakers[0]) p.unshift(x.event === 'neighbor planted' ? 'planted' : x.event); bump(paths, `${p.join(' > ')}${genOf(e.name) || e.wakers.some((w) => genOf(w.name)) ? ' (bred)' : ''}`); }
      }
      for (const it of s.store) if (!seen.has(it.id)) {
        seen.add(it.id); const g = it.genome, d = g.rules[0].do.find((x) => x.verb === 'add')?.amount;
        const b = (born[slot(g.lineage.gen)] ??= { n: 0, life: 0, breedAge: 0, rest: 0, adds: 0, amount: 0 });
        b.n++; b.life += g.lifespan; b.breedAge += g.breedAge; b.rest += g.breedCooldown; if (typeof d === 'number') { b.adds++; b.amount += d; }
        bump(bornRoads, road(g.rules[0])); dead.born++; if (g.lifespan < 4) dead.short++; // 4 is the shortest life in the word list
        if (g.lineage.gen === 1) { const p = g.lineage.parents.sort(); bump(pairs, p.join(' + ')); first.all++; if (p.includes('Linden')) first.linden++; if (p[0] === p[1]) first.sameKind++; }
      }
    });
    if (!change && r.vitality !== saved.get(keyOf(j))) throw new Error(`not the same game: ${keyOf(j)}`);
    stats.births += last.births ?? r.births; stats.planted += last.hybridsPlanted; stats.paid += last.converted; fig.blight += last.blightSnags;
  }
  console.log(`\n${bot} ${change ?? 'today'}: ${J(stats)}  Fig: kills ${fig.kills}, mean age of victim ${(fig.ages / fig.kills).toFixed(1)}, 3 years or younger ${pct(fig.young, fig.kills)}, blighted cells ${fig.blight}`);
  console.log(`Fig kills: ${J(from)}. Born with less than 4 years to live: ${pct(dead.short, dead.born)}. First pairs with a Linden ${pct(first.linden, first.all)}, two of one kind ${pct(first.sameKind, first.all)}`);
  console.log('acts at step 3 or later, by road:', top(paths, 14));
  for (const [k, g] of Object.entries(acts)) console.log(`  acts of ${k}: ${g.acts}, base points per act ${(g.base / g.acts).toFixed(1)}, trees woken per act ${(g.wakes / g.acts).toFixed(2)}`);
  for (const [k, b] of Object.entries(born)) console.log(`  born ${k}: ${b.n}, life ${(b.life / b.n).toFixed(1)}, breeding age ${(b.breedAge / b.n).toFixed(1)}, rest ${(b.rest / b.n).toFixed(1)}, fixed points ${(b.amount / b.adds).toFixed(1)}`);
  console.log('  roads of the born:', top(bornRoads)); console.log('  first pairs:', top(pairs, 8));
}
await pacer.finish(); console.log('CPU', J(pacer.report().peak1sMsUpperBound), pacer.report().avgOneCpu.toFixed(2), 'overruns', pacer.report().overruns);
