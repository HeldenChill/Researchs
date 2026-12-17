// Reads reach-results/*.json and prints tables, 2 x 2 effects, perturbation, repeat and layout replays.
import { readFileSync, writeFileSync } from 'node:fs';
import { CONFIGS, NAMES, staticRun, legalRun, dealHands, peak, fits, med, mean, reactionsOf } from './reach-lib.mjs';
import { cloneState } from './srcx/agent.js';
import { canPlace } from './srcx/board.js';
import { placeStep } from './srcx/economy.js';
const load = (n) => JSON.parse(readFileSync(`reach-results/${n}.json`)).p2;
const f = (x) => (x >= 1e6 ? (x / 1e6).toFixed(2) + 'M' : Math.round(x).toLocaleString('en-US')), p = (x) => (100 * x).toFixed(0) + '%';
const CS = Object.keys(CONFIGS), SEEDS = [9001, 9002, 9003, 9004, 9005, 9006, 9007, 9008];
const key = (b) => JSON.stringify(b);
const name = (b) => (b.n ? `${b.n} trees` : `${b.T} seasons, max ${b.P} placements, max ${b.S} seeds`);
const val = (a) => (a.met ? a.holdMean : 0);
const on = (g) => g.map((q) => q.filter((a) => !a.off));
const near = (o) => [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => ({ x: o.x + dx, y: o.y + dy }))).filter((c) => (c.x !== o.x || c.y !== o.y) && c.x >= 0 && c.y >= 0 && c.x < 12 && c.y < 12);
const legalV = (c, plan, hands, b) => mean(SEEDS.map((s) => peak(legalRun(c, plan, hands, s, { maxPlace: b.P, maxSeeds: b.S }).rs, 'any').V));
const statV = (c, trees, trig, extra) => mean(SEEDS.map((s) => staticRun(c, trees, trig, s, extra).r.V));

function table(file) {
  const rows = load(file); console.log(`\n## ${file}`);
  for (const k of [...new Set(rows.map((r) => key(r.b)))].reverse()) { console.log('\n' + name(JSON.parse(k)));
    const V = {};
    for (const cls of ['wide', 'deep', 'any']) for (const c of CS) { const x = rows.filter((r) => key(r.b) === k && r.cls === cls && r.config === c), ok = x.filter((r) => r.met), top = x.reduce((a, r) => (val(r) > val(a) ? r : a));
      V[cls + c] = x.sort((a, b) => a.seed - b.seed).map(val);
      console.log(` ${cls.padEnd(4)} ${c.padEnd(4)} met ${ok.length}/6 best ${f(val(top))} med ${f(med(x.map(val)))} | best: train ${f(top.trainV)} holdmet ${p(top.holdMet)} depth ${top.depth.toFixed(1)} fires ${top.fires.toFixed(0)} trees ${top.trees.toFixed(0)} P ${top.P.toFixed(0)} B ${top.B.toFixed(1)} tail ${p(top.tail)} elder ${p(top.elderShare)} elderfires ${top.elders.toFixed(1)} remote ${top.remote.toFixed(1)}`); }
    for (const cls of ['wide', 'deep', 'any']) { const [o, A, B, C] = CS.map((c) => med(V[cls + c])); if (o && A && B && C) console.log(` effect ${cls}: Aspen local x${(A / o).toFixed(2)}, Elder roots x${(B / o).toFixed(2)}, both x${(C / o).toFixed(2)}, interaction x${((C * o) / (A * B)).toFixed(2)}`); }
    console.log(' deep / wide (median): ' + CS.map((c) => `${c} ${(med(V['deep' + c]) / (med(V['wide' + c]) || NaN)).toFixed(2)}`).join('  '));
  }
}

function perturb(file) {
  const rows = load(file), legal = file.startsWith('legal'); console.log(`\n## Construction difficulty, ${file} (mean share of Vitality kept; break = change keeps under 50%)`);
  for (const k of [...new Set(rows.map((r) => key(r.b)))].reverse()) for (const cls of ['wide', 'deep']) for (const c of CS) {
    const b = JSON.parse(k), x = rows.filter((r) => key(r.b) === k && r.cls === cls && r.config === c && r.met).sort((a, z) => val(z) - val(a)).slice(0, 3); if (!x.length) continue;
    const mv = [], sub = [], del = []; let crit = 0, n = 0;
    for (const r of x) {
      if (legal) { const hands = dealHands(r.seed, b.T), plan = on(r.g), base = legalV(c, plan, hands, b); const pk = peak(legalRun(c, plan, hands, 101, { maxPlace: b.P, maxSeeds: b.S }).rs, cls);
        plan.forEach((q, qi) => q.forEach((a, ai) => { if (qi > pk.season) return; n++;
          const alt = (fn) => { const P = structuredClone(plan), H = structuredClone(hands); fn(P, H); return legalV(c, P, H, b) / base; };
          const m = near(a).filter((_, i) => i % 3 === (qi + ai) % 3).map((q2) => alt((P) => Object.assign(P[qi][ai], q2))); mv.push(...m);
          const s = NAMES.filter((N, i) => N !== hands[qi][a.c] && i % 3 === (qi + ai) % 3).map((N) => alt((P, H) => { H[qi][a.c] = N; })); sub.push(...s);
          if (mean([...m, ...s]) < 0.5) crit++;
          if (qi + 1 < b.T) del.push(alt((P, H) => { const [g] = P[qi].splice(ai, 1); H[qi + 1].push(H[qi][a.c]); P[qi + 1].unshift({ ...g, c: H[qi + 1].length - 1 }); })); }));
      } else { const { trees, trig } = r.g, base = statV(c, trees, trig); const taken = new Set([...trees, trig].map((t) => `${t.x},${t.y}`));
        trees.forEach((t, i) => { n++; const alt = (o) => statV(c, trees.map((u, j) => (j === i ? { ...u, ...o } : u)), trig) / base;
          const m = near(t).filter((q) => !taken.has(`${q.x},${q.y}`)).map(alt), s = NAMES.filter((N) => N !== t.n).map((N) => alt({ n: N }));
          mv.push(...m); sub.push(...s); if (mean([...m, ...s]) < 0.5) crit++; }); }
    }
    const d = (a) => (a.length ? `${p(mean(a))} (break ${p(a.filter((v) => v < 0.5).length / a.length)}, fine ${p(a.filter((v) => v >= 0.9).length / a.length)})` : 'none');
    console.log(` ${name(b)} ${cls} ${c}: move ${d(mv)} | substitute ${d(sub)}${legal ? ` | delay ${d(del)}` : ''} | critical ${(crit / x.length).toFixed(1)} of ${(n / x.length).toFixed(0)}`);
  }
}

function again(s, n = 3) { // best possible next planting near the forest, n times in a row, no season between
  const out = []; let st = s;
  for (let i = 0; i < n; i++) { let best = { V: 0 };
    for (const N of ['Birch', 'Hawthorn', 'Oak', 'Elder', 'Strangler Fig', 'Rowan']) for (const c of st.cells.values()) { if (!canPlace(st, c.x, c.y)) continue;
      const t = cloneState(st); t.trees.forEach((u) => (u.calledBy = new Set())); const g = structuredClone(t.pool.find((q) => q.name === N)); placeStep(t, g, c.x, c.y); const r = reactionsOf(t.chainLog)[0]; if (r && r.V > best.V) best = { V: r.V, t }; }
    out.push(best.V); if (!best.t) break; st = best.t; }
  return out;
}
function extras() {
  const L = load('legal'), S = load('static');
  console.log('\n## Representative legal winners: actual cost, cumulative, repeat');
  for (const k of [...new Set(L.map((r) => key(r.b)))].reverse()) for (const cls of ['wide', 'deep', 'any']) for (const c of CS) {
    const b = JSON.parse(k), x = L.filter((r) => key(r.b) === k && r.cls === cls && r.config === c && r.met); if (!x.length) continue;
    const r = x.reduce((a, z) => (val(z) > val(a) ? z : a)), hands = dealHands(r.seed, b.T), g = legalRun(c, on(r.g), hands, 101, { maxPlace: b.P, maxSeeds: b.S }), pk = peak(g.rs, cls), q = pk.season;
    const cut = legalRun(c, on(r.g).slice(0, q + 1), hands.slice(0, q + 1), 101, { maxPlace: b.P, maxSeeds: b.S });
    const ag = again(cut.s, 2), all = x.map((z) => legalRun(c, on(z.g), dealHands(z.seed, b.T), 9001, { maxPlace: b.P, maxSeeds: b.S }));
    const before = g.played.filter((a) => a.q <= q), soil = [...cut.s.cells.values()].reduce((a, o) => a + o.soil, 0);
    console.log(` ${name(b)} ${cls} ${c}: peak ${f(pk.V)} season ${q + 1} placed ${before.length} seeds ${before.reduce((a, o) => a + o.pay, 0)} | cells ${cut.s.trees.length} trees + ${[...cut.s.cells.values()].filter((o) => o.snag).length} snags, soil ${soil}, deaths ${before.length - cut.s.trees.length} | next plantings ${ag.map((v) => p(v / pk.V)).join(', ')} | cumulative ${f(g.cum)}, planted part ${p(g.rs.filter((o) => o.player).reduce((a, o) => a + o.V, 0) / g.cum)} | med cumulative (${x.length} seeds) ${f(med(all.map((o) => o.cum)))}`);
  }
  console.log('\n## Static winners replayed: local listening (diagnostic), soil 4 everywhere, next plantings');
  for (const k of [...new Set(S.map((r) => key(r.b)))].reverse()) for (const cls of ['wide', 'deep']) for (const c of CS) {
    const x = S.filter((r) => key(r.b) === k && r.cls === cls && r.config === c && r.met); if (!x.length) continue; const { trees, trig } = x.reduce((a, z) => (val(z) > val(a) ? z : a)).g;
    const v = statV(c, trees, trig), { r, s } = staticRun(c, trees, trig, 101);
    console.log(` ${name(JSON.parse(k))} ${cls} ${c}: ${f(v)} | local listening ${p(statV(c, trees, trig, { extra: { localListen: true } }) / v)} | soil 4 x${(statV(c, trees, trig, { soil: 4 }) / v).toFixed(2)} | next ${again(s, 2).map((z) => p(z / r.V)).join(', ')} | species ${NAMES.map((N) => [N, trees.filter((t) => t.n === N).length]).filter((o) => o[1]).map((o) => o.join(' ')).join(', ')}, plant ${trig.n}`);
  }
}
const ab = { Oak: 'Oa', Birch: 'Bi', Aspen: 'As', Linden: 'Li', Rowan: 'Ro', Willow: 'Wi', 'Strangler Fig': 'Fi', Yew: 'Ye', Alder: 'Al', Elder: 'El', Hawthorn: 'Ha' };
export function draw(g) { const all = [...g.trees, { ...g.trig, t: 1 }], xs = all.map((t) => t.x), ys = all.map((t) => t.y); const L = [];
  for (let y = Math.min(...ys); y <= Math.max(...ys); y++) L.push(Array.from({ length: Math.max(...xs) - Math.min(...xs) + 1 }, (_, i) => { const t = all.find((o) => o.x === i + Math.min(...xs) && o.y === y); return t ? (t.t ? `*${ab[t.n]}` : ` ${ab[t.n]}`) : '  .'; }).join(' ')); return L.join('\n'); }
const what = process.argv.slice(2);
for (const w of what) if (w === 'extras') extras(); else if (w.startsWith('perturb-')) perturb(w.slice(8)); else if (w.startsWith('draw-')) { const [, n, cls, c] = w.split('-'); const r = load('static').filter((o) => o.b.n === +n && o.cls === cls && o.config === c && o.met).reduce((a, z) => (val(z) > val(a) ? z : a)); console.log(`${w} ${f(val(r))}\n${draw(r.g)}`); } else table(w);
