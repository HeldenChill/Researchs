// Run: node summarize.mjs   (writes results.md and pairs.csv)
import { readFileSync, writeFileSync } from 'node:fs';
import { cases, groups, deltas, reaches } from './run.mjs';
import { MODES } from './transport.mjs';
import { med, table } from '../lib.mjs';
const KEY = ['seed', 'bot', 'delta', 'reach', 'mode'], id = (r) => KEY.map((k) => r[k]).join('|');
// Every planned case once, nothing else.
export function index(rows, planned) {
  const m = new Map();
  for (const r of rows) { if (m.has(id(r))) throw new Error(`duplicate ${id(r)}`); m.set(id(r), r); }
  for (const c of planned) if (!m.has(c.join('|'))) throw new Error(`missing ${c.join('|')}`);
  if (m.size !== planned.length) throw new Error('unplanned rows');
  return m;
}
export function compare(a, b) { // paired by position, same seed
  a.forEach((r, i) => { if (r.seed !== b[i].seed) throw new Error('pairing'); });
  const d = (f) => a.map((r, i) => f(r) - f(b[i])), wtl = (x) => [x.filter((v) => v > 1e-9).length, x.filter((v) => Math.abs(v) <= 1e-9).length, x.filter((v) => v < -1e-9).length].join('/');
  const V = d((r) => r.V), rel = a.map((r, i) => r.V / b[i].V - 1), P = d((r) => r.converted), M = d((r) => r.depleted), U = d((r) => r.unusedNeverAimed);
  return { V: med(V), rel: med(rel), lo: Math.min(...rel), hi: Math.max(...rel), wtlV: wtl(V), P: med(P), Plo: Math.min(...P), Phi: Math.max(...P), wtlP: wtl(P), M: med(M), wtlM: wtl(M), U: med(U), wtlU: wtl(U),
    boards: a.filter((r, i) => r.boards === b[i].boards).length, hands: a.filter((r, i) => r.hands === b[i].hands).length };
}
if (import.meta.main) {
  const rows = readFileSync(new URL('games.jsonl', import.meta.url), 'utf8').trim().split('\n').map((l) => JSON.parse(l)), m = index(rows, cases);
  const f = (x, n = 1) => { const y = Number(x.toFixed(n)); return y === 0 ? '0' : String(y); }, pc = (x) => `${f(100 * x)}%`, out = ['# Pass 4 results', `${rows.length} games. W/T/L counts seeds where the first mode was higher, equal or lower. Changes are medians of within-seed differences.`];
  const settings = Object.keys(groups).flatMap((b) => deltas.flatMap((d) => reaches.map((r) => [b, d, r]))), get = ([b, d, r], mode) => Array.from({ length: groups[b] }, (_, i) => m.get([1301 + i, b, d, r, mode].join('|')));
  const pairs = [['pull', 'idle'], ['push', 'idle'], ['push', 'pull']], csv = ['bot,delta,reach,compare,seed,V_a,V_b,V_change,converted_change,mc_spent_change,unused_untargeted_change,same_boards,same_hands'];
  for (const [a, b] of pairs) {
    out.push(`## ${a} against ${b}`, table(['Bot', 'δ', 'Converter', 'V change', 'V change %', 'V range %', 'V W/T/L', 'P converted', 'range', 'W/T/L', 'Mc spent', 'W/T/L', 'Unused P, untargeted cells', 'W/T/L', 'Same boards', 'Same hands'], settings.map((s) => {
      const A = get(s, a), B = get(s, b), c = compare(A, B);
      A.forEach((r, i) => csv.push([...s, `${a}-${b}`, r.seed, r.V, B[i].V, r.V - B[i].V, r.converted - B[i].converted, r.depleted - B[i].depleted, r.unusedNeverAimed - B[i].unusedNeverAimed, r.boards === B[i].boards, r.hands === B[i].hands].join(',')));
      return [...s, f(c.V), pc(c.rel), `${pc(c.lo)} to ${pc(c.hi)}`, c.wtlV, f(c.P), `${f(c.Plo)} to ${f(c.Phi)}`, c.wtlP, f(c.M), c.wtlM, f(c.U), c.wtlU, `${c.boards}/${A.length}`, `${c.hands}/${A.length}`]; })));
  }
  out.push('## Where moved P went', 'Share of moved P by whether a converter aims at the cell then or later. Delivered: into reach. Diverted: out of reach. Net moved counts each cell\'s overall gain or loss, so moved over net shows repeated handling. Medians across games with movement.',
    table(['Bot', 'δ', 'Converter', 'Mode', 'P moved', 'Net moved', 'Moved / net', 'Delivered', 'Diverted', 'Within reach', 'Never in reach', 'Positive transfers', 'Empty requests', 'Disabled', 'Games with no mover', 'Games, mover but no movement'], settings.flatMap((s) => MODES.map((mode) => {
      const R = get(s, mode), W = R.filter((r) => r.transferred > 0), q = (g) => (W.length ? med(W.map(g)) : 0), sum = (k) => R.reduce((v, r) => v + r[k], 0);
      return [...s, mode, f(med(R.map((r) => r.transferred))), f(med(R.map((r) => r.netMoved))), W.length ? f(q((r) => r.transferred / r.netMoved), 2) : '', ...['delivered', 'diverted', 'betweenAimed', 'betweenUnaimed'].map((k) => (W.length ? pc(q((r) => r[k] / r.transferred)) : '')), sum('positive'), sum('empty'), sum('disabled'), R.filter((r) => !r.moverSeasons).length, R.filter((r) => r.moverSeasons && !r.transferred).length]; }))));
  out.push('## Medians by group', table(['Bot', 'δ', 'Converter', 'Mode', 'V', 'P converted', 'Mc spent', 'Unused P', 'On untargeted cells', 'Conversion requests with no stock'], settings.flatMap((s) => MODES.map((mode) => { const R = get(s, mode), q = (g) => med(R.map(g)); return [...s, mode, f(q((r) => r.V), 0), f(q((r) => r.converted)), f(q((r) => r.depleted)), f(q((r) => r.unused)), f(q((r) => r.unusedNeverAimed)), pc(med(R.filter((r) => r.convertAttempts).map((r) => r.convertEmpty / r.convertAttempts)))]; }))));
  for (const [a, b] of pairs) out.push(`## All seeds: ${a} over ${b}, V change % (P converted change)`, ...Object.keys(groups).map((bot) => { const S = settings.filter((s) => s[0] === bot); return table(['Seed', ...S.map((s) => `${bot} δ ${s[1]} ${s[2]}`)], Array.from({ length: groups[bot] }, (_, i) => [1301 + i, ...S.map((s) => { const x = get(s, a)[i], y = get(s, b)[i]; return `${pc(x.V / y.V - 1)} (${f(x.converted - y.converted)})`; })])); }));
  writeFileSync(new URL('results.md', import.meta.url), out.join('\n\n') + '\n'); writeFileSync(new URL('pairs.csv', import.meta.url), csv.join('\n') + '\n');
}
