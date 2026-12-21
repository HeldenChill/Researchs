// Prints the per-pair observations from saved replacement traces (no engine). Run: node observe-v4.mjs
import fs from 'node:fs';
const load = (s) => JSON.parse(fs.readFileSync(`evidence-v4/traces/${s}.json`, 'utf8'));
const fires = (r) => r.trace.runs.flatMap((x) => x.fires.map((f) => ({ ...f, run: x.scope })));
const brief = (f) => `${f.name}[${f.trigger}] w${f.wave} base ${f.base} abs ${f.absorbed} own ${f.own} value ${f.value} wakers ${f.wakers.map((w) => w.split(':').slice(-2, -1)[0]).join('+') || 'root'}`;
const out = {};
for (const s of ['C2-due', 'C2-late']) {
  const r = load(s);
  out[s] = { fires: fires(r).map(brief), activateEvents: r.trace.events.filter((e) => e.type === 'activate').map((e) => `${e.byFire.split(':').slice(-3).join(':')} -> t${e.affectedId}`), vitality: r.trace.runs.at(-1).vitalityAfter };
}
for (const s of ['C3-on', 'C3-off']) {
  const r = load(s), T = 1;
  out[s] = { countdownT: r.trace.marks.map((m) => `${m.at}: ${m.state.trees.find((t) => t.id === T)?.countdown[0]} V=${m.state.vitality}`), tFires: fires(r).filter((f) => f.tree === T).map((f) => `${f.run} s${f.id.split(':')[1]} ${f.trigger} value ${f.value}`) };
}
for (const s of ['C6-on', 'C6-off']) {
  const r = load(s);
  out[s] = { pending: r.trace.runs.filter((x) => x.pendingBirths.length).map((x) => `${x.id}: ${JSON.stringify(x.pendingBirths)}`),
    births: r.trace.events.filter((e) => e.type === 'birth').map((e) => `s${e.season} parent t${e.sourceId} partner t${e.affectedId} by ${e.byFire?.split(':').slice(-3).join(':')}`),
    marks: r.trace.marks.map((m) => `${m.at}: lifespans ${m.state.trees.map((t) => `${t.name} ${t.lifespan}`).join(', ')}; store ${JSON.stringify(m.state.store.map((x) => [x.id, x.bornSeason]))}; usable ${JSON.stringify(m.availableSeeds ?? null)}; V=${m.state.vitality}`) };
}
for (const s of ['C7-on', 'C7-off']) {
  const r = load(s);
  out[s] = { events: r.trace.events.map((e) => `${e.scope} ${e.type} src t${e.sourceId} aff t${e.affectedId} @${e.cell.x},${e.cell.y}`),
    plays: r.plays.map((p) => `${JSON.stringify(p.result)} energy ${p.before.energy}->${p.after.energy} store ${p.before.store}->${p.after.store}`),
    cell22: r.trace.marks.map((m) => `${m.at}: tree ${m.state.trees.find((t) => t.x === 2 && t.y === 2)?.name ?? '-'} snag ${JSON.stringify(m.state.snags.find((x) => x.x === 2 && x.y === 2) ?? null)}`) };
}
console.log(JSON.stringify(out, null, 1));
