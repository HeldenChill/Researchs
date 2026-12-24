// What does the poison of a killed tree take? Replays the farmer games of bots-new. node probe-poison.mjs
// Its games were played at commit adb39a4, before the life repair and before Cypress heard births. To play them again, check out that commit.
// The engine counts every poisoned stump. A kill leaves one when the victim still had more than 2 years. The rest are trees the poison took.
import { PARTS, playJob } from './balance.mjs';
import { makePacer } from '../dead-paths/pass-1/pacer.mjs';
const pacer = makePacer(), n = { games: 0, kills: 0, youngKills: 0, poisonedStumps: 0, gamesHit: 0 }, spread = [];
for (const j of PARTS['bots-new'].filter((x) => x.bot === 'farmer')) {
  let trees = new Map(), stats, young = 0;
  await playJob(j, pacer, (s) => {
    stats = s.stats;
    for (const e of s.chainLog) if (e.name === 'Strangler Fig') for (const c of e.targets) if (!e.fizzled.includes(c)) {
      const age = e.base / 10, was = trees.get(c); // same cell and a fitting age: the tree of last year, else planted this year
      n.kills++; if (!(was && was.age <= age && was.life - age <= 2)) young++;
    }
    trees = new Map(s.trees.map((t) => [`${t.x},${t.y}`, { age: t.age, life: t.genome.lifespan }]));
  });
  n.games++; n.youngKills += young; n.poisonedStumps += stats.blightSnags; spread.push(stats.blightSnags - young);
}
await pacer.finish();
const taken = spread.reduce((a, b) => a + b, 0); n.gamesHit = spread.filter((x) => x > 0).length;
console.log(JSON.stringify(n)); console.log('trees taken by poison', taken, 'per kill', (taken / n.kills).toFixed(2), 'per game', spread.join(' ')); console.log('CPU', pacer.report().peak1sMsUpperBound, pacer.report().overruns);
