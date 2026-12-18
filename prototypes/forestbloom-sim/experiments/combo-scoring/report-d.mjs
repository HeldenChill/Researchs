// Shape D against today and CS-1, same cases as report.mjs: 4 bots, 10 seeds, lifeScale 1, 2, 3.
// Needs srcd (see README). Engines: T6 (today's engine) and fireOnce (SF-6). Scores:
//   today = simulator sum of fires; CS-1 = all points x (1 + all boosts) per reaction;
//   D = values flow back: (points + absorbed) x own multiplier x m, split equally between m wakers.
import { runEconomyGame, ECONOMY_CFG } from './srcd/economy-run.js';
import { BOTS } from './srcd/bots.js';

const med = (xs) => { const s = [...xs].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const f = (x) => (x >= 1e6 ? (x / 1e6).toFixed(2) + 'M' : x >= 1e4 ? Math.round(x / 1e3) + 'K' : Math.round(x).toLocaleString('en-US'));
const pc = (x) => (x * 100).toFixed(1) + '%';

// One reaction per planting, one per other root fire (same split as report.mjs).
function reactions(log) {
  const g = new Map();
  for (const e of log) {
    const key = e.origin === 'player' ? `${e.runNo}|plant` : `${e.runNo}|${e.path[0]}`;
    const r = g.get(key) ?? g.set(key, { es: [], player: e.origin === 'player' }).get(key);
    r.es.push(e);
  }
  return [...g.values()];
}
function scoreD(es) {
  const at = new Map(es.map((e, i) => [e, i])), absorbed = es.map(() => 0), value = es.map(() => 0);
  let total = 0, maxM = 1, multi = 0, hub = null, hubV = -1;
  for (const i of es.map((_, i) => i).sort((a, b) => es[b].wave - es[a].wave)) {
    const e = es[i], w = e.wakers.filter((x) => at.has(x)), m = Math.max(1, w.length);
    value[i] = (e.gained / e.own + absorbed[i]) * e.own * m;
    maxM = Math.max(maxM, m); if (m > 1) multi++;
    if (!w.length) { total += value[i]; if (value[i] > hubV) { hubV = value[i]; hub = e.name; } }
    for (const x of w) absorbed[at.get(x)] += value[i] / m;
  }
  return { total, maxM, multi, hub };
}
function summarise(st, engine) {
  const rs = reactions(st.chainLog).map((r) => {
    let P = 0, B = 1, old = 0, len = 0;
    for (const e of r.es) { P += e.gained / e.own; B += e.own - 1; old += e.gained; len = Math.max(len, e.path.length); }
    const d = engine === 'once' ? scoreD(r.es) : null;
    return { player: r.player, fires: r.es.length, len, today: old, cs1: P * B, d: d?.total ?? 0, maxM: d?.maxM ?? 1, multi: d?.multi ?? 0, hub: d?.hub };
  });
  for (const r of rs) if (engine === 'once' && r.fires === 1 && (Math.abs(r.d - r.today) > 1e-6 || Math.abs(r.cs1 - r.today) > 1e-6)) throw Error('single fire mismatch');
  const today = rs.reduce((a, r) => a + r.today, 0);
  if (Math.abs(today - st.vitality) > 1) throw Error('today mismatch');
  return rs;
}

const MODES = [['today', 'T6', 'today'], ['CS-1', 'T6', 'cs1'], ['today', 'once', 'today'], ['CS-1', 'once', 'cs1'], ['D', 'once', 'd']];
for (const lifeScale of [1, 2, 3]) for (const bot of ['farmer', 'network', 'spreader', 'saver']) {
  const games = { T6: [], once: [] };
  for (const engine of ['T6', 'once']) for (let seed = 1; seed <= 10; seed++) {
    let st; runEconomyGame(seed, { ...ECONOMY_CFG, lifeScale, fireOnce: engine === 'once' }, (s) => { st = s; BOTS[bot](s); });
    games[engine].push({ rs: summarise(st, engine), fires: st.chainLog.length, trees: st.trees.length });
  }
  for (const [name, engine, k] of MODES) {
    const R = games[engine].map(({ rs, fires }) => {
      const V = rs.reduce((a, r) => a + r[k], 0) || 1, top = rs.reduce((a, r) => (r[k] > a[k] ? r : a), rs[0]);
      const sh = (t) => rs.filter(t).reduce((a, r) => a + r[k], 0) / V;
      return { V, fires, top: top[k] / V, tv: top[k], tl: top.len, tn: top.fires, one: sh((r) => r.len === 1), two: sh((r) => r.len === 2), three: sh((r) => r.len === 3), four: sh((r) => r.len >= 4), pl: sh((r) => r.player), len: Math.max(...rs.map((r) => r.len)), maxM: Math.max(...rs.map((r) => r.maxM)), multi: rs.reduce((a, r) => a + r.multi, 0) / Math.max(1, rs.reduce((a, r) => a + r.fires, 0)), hub: top.hub };
    });
    const M = (x) => med(R.map((r) => r[x])), best = R.reduce((a, r) => (r.V > a.V ? r : a));
    console.log(`x${lifeScale} ${bot.padEnd(8)} | ${(name + ' ' + engine).padEnd(11)} | med ${f(M('V')).padStart(7)} min ${f(Math.min(...R.map((r) => r.V))).padStart(7)} max ${f(best.V).padStart(7)} | fires ${M('fires')} | steps 1:${pc(M('one'))} 2:${pc(M('two'))} 3:${pc(M('three'))} 4+:${pc(M('four'))} | planted ${pc(M('pl'))} | top combo med ${pc(M('top'))} worst ${pc(Math.max(...R.map((r) => r.top)))} | longest ${Math.max(...R.map((r) => r.len))}` +
      (k === 'd' ? ` | max m ${Math.max(...R.map((r) => r.maxM))}, fires m>1 ${pc(M('multi'))} | best top combo ${f(best.tv)} ${best.tn} fires ${best.tl} steps, hub ${best.hub}` : ''));
  }
}
