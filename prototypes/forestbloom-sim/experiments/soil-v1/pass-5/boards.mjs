// Example boards from the scarce-scorer planning game. Run: node boards.mjs > boards.md
import { readFileSync } from 'node:fs';
import { deck, land, replay } from './plan-game.mjs';
const R = readFileSync(new URL('limited.jsonl', import.meta.url), 'utf8').trim().split('\n').map((l) => JSON.parse(l)), f = (x) => x.toFixed(1), key = (r) => [r.rich, r.strong, r.seed].join('|');
const M = (l, a = null) => new Map(R.filter((r) => r.letters === l && r.arm === a).map((r) => [key(r), r])), RK = M('RWK'), RO = M('RW'), KD = M('RWKD'), EQ = M('RWKM', 'all:equal'), OC = M('RWKM', 'occupied:equal'), CV = M('RWKM', 'covered:equal');
const name = (r) => (r.letters === 'RWKM' ? { 'all:equal': 'equal, all cells', 'occupied:equal': 'equal, trees only', 'covered:equal': 'equal, converter cells' }[r.arm] : { RW: 'scorers only', RWK: 'no mover', RWKD: 'depositor allowed' }[r.letters]);
const grid = (s, cell) => Array.from({ length: 5 }, (_, y) => Array.from({ length: 5 }, (_, x) => cell(s.cells.get(`${x},${y}`)).padStart(5)).join(''));
function show(title, note, a, b) { const s0 = land(a.seed, 5, 0.75, false, a.rich), cols = [['Natural Mult', ...grid(s0, (c) => c.m0.toFixed(2))], ['Starting Potential', ...grid(s0, (c) => f(c.p))]], ends = [a, b].map((r) => { const s = replay(r.seed, 5, 0.75, deck(r.arm, r.amount, 'limited', r.strong), r.plan, 24, false, r.rich); if (Math.abs(s.vitality - r.V) > 1e-6) throw new Error('replay'); const at = Object.fromEntries(r.plan.map(([c, x, y], i) => [`${x},${y}`, c + (i + 1)])); cols.push([name(r), ...grid(s0, (c) => at[`${c.x},${c.y}`] ?? '.')]); return `${name(r)}: ${Math.round(r.V)} Vitality, ${f(r.converted)} P converted, ${f(r.moved)} moved`; });
  console.log(`## ${title}\n\n${note}\n\n\`\`\`text\n${cols[0].map((_, i) => cols.map((c) => c[i].padEnd(30)).join('').trimEnd()).join('\n')}\n\`\`\`\n\nMap ${a.seed}, Potential up to ${a.rich}, strong scorer ${a.strong}.\n\n- ${ends.join('\n- ')}\n`); }
const top = (A, B, ok = () => true, sign = -1) => [...A].filter(([k, r]) => ok(r) && Math.abs(r.V - B.get(k).V) > 1e-9).sort((p, q) => sign * (p[1].V / B.get(p[0]).V - q[1].V / B.get(q[0]).V))[0];
console.log('# Example boards\n\nR strong scorer, W weak scorer, K converter, M mover, D depositor. The number is the turn it was planted. 24 seasons, δ 0.75. Every board is replayed before printing.\n');
let k;
k = [...EQ.keys()].find((q) => q.startsWith('8|60')); show('Current map: no soil card is worth a turn', 'The best plan only adapts: strong scorers go to the best natural land.', EQ.get(k), RO.get(k));
[k] = top(KD, RK, (r) => r.rich === 8); show('Current map, stronger scorers: making Potential on the spot', 'A depositor reshapes poor supply without any transport.', KD.get(k), RK.get(k));
[k] = top(EQ, RK); show('Equal split over all cells succeeds', 'Its largest gain over the best plan without a mover.', EQ.get(k), RK.get(k));
[k] = top(OC, EQ, (r) => r.rich === 24); show('Trees only beats all cells', 'The player steers the split by choosing which trees stand beside the mover.', OC.get(k), EQ.get(k));
[k] = top(CV, EQ, () => true, 1); show('Targeting converter cells fails', 'Its largest loss against the plain rule.', CV.get(k), EQ.get(k));
k = [...EQ].filter(([, r]) => r.prepared > 0).sort((a, b) => b[1].prepared - a[1].prepared)[0][0]; show('Preparing empty land', `${f(EQ.get(k).prepared)} P reached cells before anything was planted on them.`, EQ.get(k), OC.get(k));
