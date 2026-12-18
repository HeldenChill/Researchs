// Phase 3: isolate Greedy E. ENGINE=guard node --max-old-space-size=8192 run-phase3.mjs  -> results/phase3.json
// One factor per comparison; E unchanged is the control. Score = geometric-mean Vitality vs E (same seeds).
import { writeFileSync } from 'node:fs';
import { evaluate, relScore, ENGINE, INERT } from './roster.mjs';
import { ROSTERS, textOf } from './rosters.mjs';

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const MAIN = { seeds: range(1, 30) }, HOLD = { seeds: range(31, 50) };
const log = (...a) => console.error(new Date().toISOString().slice(11, 19), ...a);
const E = ROSTERS.E();
const rule = (t) => t.rules[0];
const isRoots = (t) => !!rule(t).reach.roots;
const isAge = (t) => rule(t).do.some((d) => typeof d.amount === 'object' && d.amount.read === 'target age');

// Factor transforms. Each returns { pool, cfg } from { pool, cfg }; `only` limits to one tree name.
const map = (f, only) => ({ pool, cfg }) => ({ cfg, pool: pool.map((t) => (only && t.name !== only ? t : f(structuredClone(t)))) });
const F = {
  roots: (only) => map((t) => { if (isRoots(t)) rule(t).reach = { range: 1 }; return t; }, only),
  age: (only) => map((t) => { if (isAge(t)) rule(t).do = rule(t).do.map((d) => (typeof d.amount === 'object' ? { ...d, amount: 20 } : d)); return t; }, only),
  soil: () => ({ pool, cfg }) => ({ pool, cfg: { ...cfg, soilBonus: 0 } }),
  birth: () => map((t) => (rule(t).when.on === 'birth' && rule(t).do[0].verb === 'activate' ? { ...INERT(), name: t.name + '-off' } : t)),
  death: () => map((t) => (rule(t).when.on === 'death' && rule(t).do[0].verb === 'activate' ? { ...INERT(), name: t.name + '-off' } : t)),
  tags: () => ({ pool, cfg }) => ({ cfg, pool: pool.map((t, i) => ({ ...structuredClone(t), tags: [['broadleaf', 'conifer', 'flowering'][i % 3]] })) }),
  life: () => ({ pool, cfg }) => ({ cfg, pool: pool.map((t, i) => { const lifespan = [6, 8, 10, 12][i % 4];
    return { ...structuredClone(t), lifespan, breedAge: lifespan / 2, breedCooldown: [2, 3, 4, 5][(i + 1) % 4] }; }) }),
};
const LABEL = { roots: 'Roots reach to range 1', age: 'age × 10 to fixed add 20', soil: 'soil has no effect (soilBonus 0)', birth: 'birth activation off (Inert)',
  death: 'death activation off (Inert)', tags: 'tags cycle broadleaf/conifer/flowering', life: 'lifespan 6-12 and breeding varied' };

const out = { engine: ENGINE, control: E.map((t) => ({ name: t.name, text: textOf(t), roots: isRoots(t), age: isAge(t) })), rows: [] };
const save = () => writeFileSync('results/phase3.json', JSON.stringify(out, null, 1));
const base = { main: evaluate(E, MAIN), hold: evaluate(E, HOLD) };
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
function run(id, label, steps, hold = false) {
  let v = { pool: E, cfg: {} };
  for (const s of steps) v = s(v);
  const res = {};
  for (const [k, opt] of [['main', MAIN], ...(hold ? [['hold', HOLD]] : [])]) {
    const ev = evaluate(v.pool, { ...opt, cfg: v.cfg });
    const gt = sum(ev.gain);
    res[k] = { score: relScore(ev, base[k]), perBot: Object.fromEntries(Object.keys(ev.perBot).map((b) => [b, Math.exp(ev.perBot[b].logMean - base[k].perBot[b].logMean)])),
      medians: Object.fromEntries(Object.entries(ev.perBot).map(([b, x]) => [b, Math.round(x.median)])), peak: ev.peak, effective: ev.effective, top: ev.top, topShare: ev.topShare,
      runaways: ev.runaways, byEvent: ev.byEvent, shares: Object.fromEntries(Object.entries(ev.gain).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([n, g]) => [n, +(g / gt).toFixed(3)])) };
  }
  out.rows.push({ id, label, ...res }); save();
  log(id.padEnd(22), res.main.score.toFixed(3), hold ? 'hold ' + res.hold.score.toFixed(3) : '', 'eff', res.main.effective.toFixed(2), 'top', res.main.top, (res.main.topShare * 100).toFixed(0) + '%', label);
}

run('control', 'E unchanged', [], true);
for (const k of Object.keys(F)) run(k, LABEL[k], [F[k]()], true);
for (const t of E.filter(isRoots)) run(`roots:${t.name}`, `only ${t.name} roots to range 1`, [F.roots(t.name)]);
for (const t of E.filter(isAge)) run(`age:${t.name}`, `only ${t.name} age to fixed`, [F.age(t.name)]);
for (const k of ['age', 'soil', 'birth', 'death']) run(`roots+${k}`, `${LABEL.roots} + ${LABEL[k]}`, [F.roots(), F[k]()]);
run('age+soil', `${LABEL.age} + ${LABEL.soil}`, [F.age(), F.soil()]);
run('birth+death', `${LABEL.birth} + ${LABEL.death}`, [F.birth(), F.death()]);
run('tags+life', `${LABEL.tags} + ${LABEL.life}`, [F.tags(), F.life()]);
log('done');
