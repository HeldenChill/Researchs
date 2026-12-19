// Farmer, δ 0.75, all 30 seeds: where conversion changed, and which way pushes went. Run: node mechanism.mjs > mechanism.md
import { play } from './transport.mjs';
import { table } from '../lib.mjs';
const f = (x) => String(Number(x.toFixed(1))), rows = [], dirs = [];
const conv = (s) => { const m = {}; for (const e of s.chainLog) for (const o of e.soil) if (o.op === 'convert') m[o.cell] = (m[o.cell] ?? 0) + o.actual; return m; };
for (const reach of ['cross', 'square']) {
  const tot = {}, dir = { pull: {}, push: {} };
  for (let seed = 1301; seed <= 1330; seed++) {
    const idle = conv(play(seed, 'farmer', 0.75, reach, 'idle').s);
    for (const mode of ['pull', 'push']) {
      const { s } = play(seed, 'farmer', 0.75, reach, mode), c = conv(s), net = {}, t = (tot[mode] ??= { moved: 0, gain: 0, lose: 0, gained: 0, lost: 0, capped: 0 });
      for (const e of s.chainLog) for (const o of e.soil) if (o.op === 'transfer' && o.actual > 0) { net[o.from] = (net[o.from] ?? 0) - o.actual; net[o.cell] = (net[o.cell] ?? 0) + o.actual; t.moved += o.actual;
        const [a, b] = o.from.split(',').map(Number), [x, y] = o.cell.split(',').map(Number), k = (mode === 'pull' ? [a - x, b - y] : [x - a, y - b]).join(); dir[mode][k] = (dir[mode][k] ?? 0) + o.actual; }
      for (const k of new Set([...Object.keys(c), ...Object.keys(idle), ...Object.keys(net)])) { const d = (c[k] ?? 0) - (idle[k] ?? 0), n = net[k] ?? 0; if (n > 0) { t.gained += n; t.gain += d; } else if (n < 0) { t.lost -= n; t.lose += d; } }
    }
  }
  for (const m of ['pull', 'push']) { const t = tot[m]; rows.push([reach, m, f(t.moved), f(t.gained), f(t.gain), f(t.lost), f(t.lose)]); const D = dir[m], all = Object.values(D).reduce((a, b) => a + b, 0); dirs.push([reach, m, ...['0,-1', '-1,0', '1,0', '0,1'].map((k) => `${f(100 * (D[k] ?? 0) / all)}%`)]); }
}
console.log('# Farmer mechanism totals, 30 seeds, δ 0.75\n\nCells are grouped by net P gained or lost through movement over the game. Conversion change is against the same cells under idle.\n');
console.log(table(['Converter', 'Mode', 'P moved', 'Net P into gaining cells', 'Conversion change there', 'Net P out of losing cells', 'Conversion change there'], rows));
console.log('\nP moved by neighbour direction, seen from the mover.\n'); console.log(table(['Converter', 'Mode', 'North', 'West', 'East', 'South'], dirs));
