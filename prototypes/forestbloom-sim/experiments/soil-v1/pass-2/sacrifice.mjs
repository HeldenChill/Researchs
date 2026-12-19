// Part 3. One orchard site beside a standing converter. One placement per season. Run: node sacrifice.mjs > results/sacrifice.md
// An unused placement plants a filler scorer (life 8, 10 per season) on one of 12 free cells, so every card spent on the site has a price.
// Modes: natural; one-shot remover (a card each time); standing remover (one card, fires on a fixed cadence); free (diagnostic, no card).
import { writeFileSync } from 'node:fs';
import { state, at, g, put, add, convert, r2, table, runSeason, SQ, DELTAS, every } from './util.mjs';
import { formatChain } from '../../../src/replay.js';
const LIFE = 8, LEGACY = 8, X = [3, 3], CUT = [3, 4], SLOTS = [];
for (let y = 7; y < 11; y += 1) for (const x of [0, 3, 6]) SLOTS.push([x, y]);
export function run({ delta = 0.75, mode = 'natural', age = 6, factor = null, base = 10, kin = false, seasons = 48, rot = 1, stopAfter = Infinity, log = false }) {
  const s = state({ boardSize: 12, soilDelta: delta, snagRot: rot, soilChargeCaptured: process.env.CAPTURED === '1' });
  const tree = g('T', { when: { every: 1 }, reach: SQ, filter: { tags: ['Z'] }, do: [add(base)] }, { lifespan: LIFE, legacy: LEGACY, ...(factor ? { sacrifice: { factor, minAge: age } } : {}) });
  const cutter = (n, life) => g('Cutter', { when: { every: n }, reach: { range: 1, shape: 'cross' }, filter: { tags: ['T'] }, do: [{ verb: 'change', op: 'remove' }] }, { lifespan: life, legacy: 0 });
  const filler = g('F', { when: { every: 1 }, reach: SQ, filter: { tags: ['G'] }, do: [add(10)] }, { lifespan: LIFE, legacy: 0 });
  put(s, g('Z', []), 4, 3); put(s, g('K', every('T', convert(99))), 3, 2);
  for (const [x, y] of SLOTS) put(s, g('G', []), x + 1, y);
  const kinTree = () => g('Kin', { when: { every: 1 }, reach: SQ, filter: { tags: ['Z'] }, do: [add(base)] }, { tags: ['T2', 'kin'], lifespan: LIFE, legacy: 0 });
  if (kin) tree.tags = ['T', 'kin'];
  let siteCards = 0, fillers = 0, cuts = 0, idle = 0, siteV = 0, blighted = 0, standing = false;
  for (let t = 0; t < seasons; t++) {
    const site = at(s, ...X), side = at(s, 4, 2), cut = at(s, ...CUT); let free = 1; const cutting = mode !== 'natural' && cuts < stopAfter;
    const put1 = (x, y, genome, opt) => { put(s, genome, x, y, opt); free--; siteCards++; };
    if (mode === 'standing' && !standing && !cut.tree && !cut.snag && site.tree) { put1(...CUT, cutter(age + 1, 1e9), { countdown: [age - site.tree.age + 1] }); standing = true; }
    if (free && !site.tree && !site.snag) put1(...X, tree);
    if (!site.tree) idle++;
    if (free && kin && !side.tree && !side.snag) put1(4, 2, kinTree());
    const due = cutting && site.tree?.age === age;
    if (due && mode === 'one-shot' && free && !cut.tree && !cut.snag) put1(...CUT, cutter(1, 1));
    const gone = due && mode === 'free'; if (gone) put(s, cutter(1, 1), ...CUT); // diagnostic: no card spent
    if (free) { const q = SLOTS.find(([x, y]) => !at(s, x, y).tree && !at(s, x, y).snag); if (q) { put(s, filler, ...q); fillers++; } }
    const before = s.stats.soil.deaths, had = site.tree, sideHad = side.tree; runSeason(s, null);
    for (const e of s.chainLog.filter((q) => q.season === t && q.listenerId === had?.id)) siteV += e.value;
    if (had && !had.alive && had.age < LIFE) cuts++;
    if (sideHad && !sideHad.alive && sideHad.age < LIFE) blighted++;
  }
  const L = s.stats.soil;
  if (log) return s;
  return { V: s.vitality, siteV, siteCards, fillers, cuts, idle, blighted, deposit: L.deathDeposited, bonus: L.sacrifices, mcEnd: at(s, ...X).mc, peakMc: L.peakMc };
}
if (import.meta.main) {
  const raw = [], go = (c) => { const r = run(c); raw.push({ ...c, ...r }); return r; }, P = (title, text) => console.log(`\n## ${title}\n\n${text}`);
  const opts = [[null, 'none'], [1.25, '1.25'], [1.5, '1.5']];
  console.log('# Selective sacrifice\n\n48 seasons, life 8, legacy 8, k 0.25, snags clear after one season unless stated. Deposits per natural death: 8.');
  P('Legal play, δ 0.75, 10 base', table(['Mode', 'Cut at age', 'Bonus', 'Potential from deaths', 'Net V', 'Net against natural', 'V from the site', 'Cards on the site', 'Fillers', 'Cuts', 'Empty seasons', 'Peak Mc'],
    [['natural', 6, null], ...['one-shot', 'standing', 'free'].flatMap((m) => [2, 4, 6].flatMap((a) => opts.map(([f]) => [m, a, f])))].map(([mode, age, factor]) => { const r = go({ mode, age, factor }), n = run({}); return [mode === 'free' ? 'free (diagnostic)' : mode, mode === 'natural' ? '' : age, factor ?? 'none', r2(r.deposit), r2(r.V), r2(r.V - n.V), r2(r.siteV), r.siteCards, r.fillers, r.cuts, r.idle, r2(r.peakMc)]; })));
  for (const base of [10, 30]) P(`Net V against natural death by δ, base ${base}`, table(['Mode', 'Cut at age', 'Bonus', ...DELTAS.map((d) => `δ ${d}`)], ['one-shot', 'standing'].flatMap((mode) => [2, 4, 6].flatMap((age) => opts.map(([factor, name]) => [mode, age, name, ...DELTAS.map((delta) => r2(go({ mode, age, factor, delta, base }).V - go({ delta, base }).V))])))));
  P('Slower snag clearing (3 seasons), net V against natural, base 30', table(['Mode', 'Cut at age', 'Bonus', ...DELTAS.map((d) => `δ ${d}`)], ['one-shot', 'standing'].flatMap((mode) => [4, 6].flatMap((age) => opts.slice(1).map(([factor, name]) => [mode, age, name, ...DELTAS.map((delta) => r2(go({ mode, age, factor, delta, base: 30, rot: 3 }).V - go({ delta, base: 30, rot: 3 }).V))])))));
  P('A kin tree beside the site (blight risk), one-shot, base 30, δ 0.75', table(['Cut at age', 'Bonus', 'Net V against natural', 'Kin trees lost early', 'Potential from deaths'], [2, 4, 6].flatMap((age) => opts.map(([factor, name]) => { const r = go({ mode: 'one-shot', age, factor, base: 30, kin: true }), n = run({ base: 30, kin: true }); return [age, name, r2(r.V - n.V), r.blighted, r2(r.deposit)]; }))));
  P('How long to keep sacrificing: first n trees only, one-shot, base 30', table(['δ', 'Cut at age', 'Bonus', ...[0, 1, 2, 4, 99].map((n) => `n = ${n}`)], [0.25, 0.75, 1.25].flatMap((delta) => [4, 6].flatMap((age) => [1.25, 1.5].map((factor) => [delta, age, factor, ...[0, 1, 2, 4, 99].map((n) => r2(go({ mode: 'one-shot', age, factor, delta, base: 30, stopAfter: n }).V))])))));
  const pre = process.env.CAPTURED === '1' ? 'captured-' : '';
  writeFileSync(`results/${pre}sacrifice.jsonl`, raw.map((r) => JSON.stringify(r)).join('\n') + '\n');
  const s = run({ mode: 'one-shot', age: 6, factor: 1.5, base: 30, log: true });
  writeFileSync(`results/${pre}sacrifice-trace.txt`, Array.from({ length: 10 }, (_, t) => `Season ${t}\n${formatChain(s, t).join('\n')}`).join('\n'));
}
