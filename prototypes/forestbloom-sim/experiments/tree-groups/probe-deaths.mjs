// How do trees die, and who hears it? Same 20 farmer games as bots-new. node probe-deaths.mjs
// Its games were played at commit adb39a4, before the life repair and before Cypress heard births. To play them again, check out that commit.
import { PARTS, playJob } from './balance.mjs';
import { makePacer } from '../dead-paths/pass-1/pacer.mjs';
const pacer = makePacer(), years = {}, planted = {}, end = {}, fig = { fires: 0, kills: 0, heard: 0 };
const bump = (o, k, x = 1) => { o[k] = (o[k] ?? 0) + x; };
for (const j of PARTS['bots-new'].filter((x) => x.bot === 'farmer')) {
  let before = new Map();
  await playJob(j, pacer, (s) => {
    const killed = new Set(), now = new Map(s.trees.map((t) => [t.id, t.genome.name]));
    const wakes = new Set(s.chainLog.flatMap((e) => e.wakers));
    for (const e of s.chainLog) if (e.name === 'Strangler Fig') { fig.fires++; if (e.targets.length > e.fizzled.length) fig.kills++; if (wakes.has(e)) fig.heard++; }
    for (const [id, n] of now) { bump(years, n); if (!before.has(id)) bump(planted, n); }
    before = now;
  });
}
await pacer.finish();
const names = Object.keys(planted).sort((a, b) => years[b] / planted[b] - years[a] / planted[a]);
console.log(names.map((n) => `${n}: planted and alive at year end ${planted[n]}, tree years ${years[n]}, mean ${(years[n] / planted[n]).toFixed(1)}`).join('\n'));
console.log('Fig', JSON.stringify(fig), 'CPU', JSON.stringify(pacer.report().peak1sMsUpperBound), pacer.report().avgOneCpu);
