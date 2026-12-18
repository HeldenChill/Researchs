// ENGINE=guardtrace node fig-value/collect.mjs <roster> <lo-hi> <K> <contBase> <out> [verify]
// One checkpointed line per game seed. contBase 0 = the historical continuation seeds (seed*100000+season*100+k).
import { existsSync, readFileSync, appendFileSync } from 'node:fs';
import { walk, observe, observeCell, CELL, ALL, FOLLOW, FIG, H, traced } from './fv-lib.mjs';
const [, , r, range, k_, base_, out, verify] = process.argv, K = +k_, base = +base_, [lo, hi] = range.split('-').map(Number);
const f = new URL(`../results/fig-value/${out}.jsonl`, import.meta.url);
const done = new Set(existsSync(f) ? readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).seed) : []);
const old = new Map(); if (verify) for (const l of readFileSync(new URL(`../results/audit/${verify}.jsonl`, import.meta.url), 'utf8').split('\n').filter(Boolean)) { const j = JSON.parse(l); old.set(j.seed, new Map(j.contexts.map((c) => [c.season, c]))); }
const m = (xs) => (xs.length ? +(xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(3) : null), rd = (x) => (x === undefined ? null : +x.toFixed(2));
for (let seed = lo; seed <= hi; seed++) {
  if (done.has(seed)) continue;
  const t0 = Date.now(), ctx = []; let checked = 0, bad = 0;
  walk(r, seed, (s, season, gains, recent) => {
    const cellsOf = Object.fromEntries(Object.entries(CELL).map(([b, c]) => [b, observeCell(s, c(s), gains)])), res = {};
    const h = old.get(seed)?.get(season);
    if (verify) { checked++; if (!h || JSON.stringify(h.hand) !== JSON.stringify(s.hand.map((g) => g.name)) || h.trees !== s.trees.length || h.store !== s.store.length || h.energy !== s.energy || h.legal !== observe(s, gains, recent).legal) bad++; }
    const skipHands = {}, raw = {};
    for (const [fn, fo] of Object.entries(FOLLOW)) for (const [b, first] of Object.entries(ALL)) {
      if (verify) { if (!(`${fn}:${b}` in (h?.res ?? {}))) continue; // replay the stored 5 continuations exactly
        const runs = Array.from({ length: 5 }, (_, k) => traced(s, first, fo, seed * 100000 + season * 100 + k)), o = h.res[`${fn}:${b}`]; checked++;
        if (o === null ? runs[0] !== null : JSON.stringify(o.map((x) => x.at)) !== JSON.stringify(runs.map((x) => x?.at))) bad++; continue; }
      const runs = Array.from({ length: K }, (_, k) => traced(s, first, fo, (base + seed * 10000 + season * 100 + k) >>> 0, { hidden: !!process.env.HIDDEN, matched: !!process.env.MATCHED }));
      if (b === 'skip') skipHands[fn] = runs.map((x) => x.hands); raw[`${fn}:${b}`] = runs[0] && runs.map((x) => x.hands);
      if (!runs[0]) { res[`${fn}:${b}`] = null; continue; }
      res[`${fn}:${b}`] = { at: H.map((q) => runs.map((x) => rd(x.at[q]))), immediate: runs[0].immediate, firstPlays: runs[0].plays[0], plays12: m(runs.map((x) => x.plays.slice(0, 12).reduce((a, c) => a + c, 0))), noPlace: m(runs.map((x) => x.noPlace)), noLegal: m(runs.map((x) => x.noLegal)),
        legal12: m(runs.map((x) => x.legal[12] ?? x.legal.at(-1))), legal6: m(runs.map((x) => x.legal[6] ?? x.legal.at(-1))), reopened: m(runs.map((x) => x.reopened)), births: m(runs.map((x) => x.births)), kills: m(runs.map((x) => x.kills.length)), killGain: m(runs.map((x) => x.kills.reduce((a, c) => a + c, 0))),
        oldKills: m(runs.map((x) => x.victimLeft.filter((v) => v !== null && v <= 2).length)), figIncome: m(runs.map((x) => x.kills[0] ?? 0)), series: Array.from({ length: 20 }, (_, q) => m(runs.map((x) => Math.log1p(Math.max(0, x.series[q] ?? x.series.at(-1)))))), guard: runs.filter((x) => x.guard).length };
    }
    for (const [k, hs] of Object.entries(raw)) if (hs && !k.endsWith('skip')) res[k].handDiff = [3, 6, 12].map((q) => m(hs.map((x, j) => +(x[q - 1] !== skipHands[k.split(':')[0]][j][q - 1]))));
    if (!verify) ctx.push({ season, obs: observe(s, gains, recent), cells: cellsOf, res });
  });
  appendFileSync(f, JSON.stringify(verify ? { roster: r, seed, checked, bad } : { roster: r, seed, contexts: ctx }) + '\n');
  console.error(new Date().toISOString().slice(11, 19), r, seed, ctx.length, `${Date.now() - t0} ms`, verify ? `checked ${checked} bad ${bad}` : '');
}
console.error('all done');
