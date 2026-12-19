// Finds and replays one helpful and one harmful farmer game against its idle twin. Run: node trace.mjs
// Farmer fires are the same list in every mode, so each fire can be compared with the same fire under idle.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { play } from './transport.mjs';
const R = readFileSync(new URL('games.jsonl', import.meta.url), 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((r) => r.bot === 'farmer' && r.delta === 0.75 && r.reach === 'cross');
const gain = (r) => r.V / R.find((x) => x.seed === r.seed && x.mode === 'idle').V - 1, moving = R.filter((r) => r.mode !== 'idle').sort((a, b) => gain(b) - gain(a));
const out = [], n = (x) => Number(x.toFixed(4));
for (const [label, pick] of [['helpful', moving[0]], ['harmful', moving.at(-1)]]) {
  const run = play(pick.seed, 'farmer', 0.75, 'cross', pick.mode).s, idle = play(pick.seed, 'farmer', 0.75, 'cross', 'idle').s, A = run.chainLog, B = idle.chainLog;
  assert.equal(A.length, B.length); A.forEach((e, i) => assert.deepEqual([e.season, e.wave, e.listenerId, e.rule, e.cell], [B[i].season, B[i].wave, B[i].listenerId, B[i].rule, B[i].cell]));
  // Per cell: sum over productive fires of the change in own Mult times the points passing through in the idle run.
  const effect = new Map();
  A.forEach((e, i) => { const b = B[i]; if (b.base + b.absorbed > 0) effect.set(e.cell, (effect.get(e.cell) ?? 0) + (e.own - b.own) * (b.base + b.absorbed)); });
  const order = [...effect].sort((x, y) => y[1] - x[1]), cell = label === 'helpful' ? order[0] : order.at(-1), [c] = cell;
  const line = (e, i, mode) => ({ game: label, mode, season: e.season, wave: e.wave, tree: e.name, at: e.cell,
    soil: e.soil.filter((o) => o.actual > 0 && (o.cell === c || o.from === c)).map((o) => ({ op: o.op, ...(o.from ? { from: o.from } : {}), to: o.cell, requested: o.requested, actual: n(o.actual) })),
    ...(e.cell === c && e.base + e.absorbed > 0 ? { fire: { own: n(e.own), passing: n(e.base + e.absorbed), value: n(e.value), mcUsed: n(e.mcUsed), charge: n(e.charge) } } : {}) });
  const lines = (L, mode) => L.map((e, i) => line(e, i, mode)).filter((x) => x.soil.length || x.fire);
  const tot = (s) => { const t = { converted: 0, inP: 0, outP: 0, deposited: 0 }; for (const e of s.chainLog) for (const o of e.soil) { if (o.op === 'convert' && o.cell === c) t.converted += o.actual; if (o.op === 'deposit' && o.cell === c) t.deposited += o.actual; if (o.op === 'transfer') { if (o.cell === c) t.inP += o.actual; if (o.from === c) t.outP += o.actual; } } const q = s.cells.get(c); return { ...Object.fromEntries(Object.entries(t).map(([k, v]) => [k, n(v)])), endP: n(q.p), endMc: n(q.mc), m0: n(q.m0) }; };
  // Where P taken from this cell went, and what was converted there.
  const dest = {}; for (const e of A) for (const o of e.soil) if (o.op === 'transfer' && o.from === c && o.actual > 0) dest[o.cell] = n((dest[o.cell] ?? 0) + o.actual);
  const conv = (s, k) => n(s.chainLog.flatMap((e) => e.soil).filter((o) => o.op === 'convert' && o.cell === k).reduce((v, o) => v + o.actual, 0));
  const head = { game: label, seed: pick.seed, mode: pick.mode, V: n(run.vitality), idleV: n(idle.vitality), gain: n(gain(pick)), converted: n(run.stats.soil.converted), idleConverted: n(idle.stats.soil.converted), cell: c, scoreEffectAtCell: n(cell[1]), cellTotals: tot(run), idleCellTotals: tot(idle),
    sentTo: Object.fromEntries(Object.entries(dest).map(([k, v]) => [k, { moved: v, convertedThere: conv(run, k), idleConvertedThere: conv(idle, k), leftThere: n(run.cells.get(k).p) }])), topCells: order.slice(0, 3).map(([k, v]) => [k, n(v)]), bottomCells: order.slice(-3).map(([k, v]) => [k, n(v)]) };
  out.push(head, ...lines(A, pick.mode), ...lines(B, 'idle')); console.log(JSON.stringify(head, null, 1));
}
writeFileSync(new URL('traces.jsonl', import.meta.url), out.map((x) => JSON.stringify(x)).join('\n') + '\n');
