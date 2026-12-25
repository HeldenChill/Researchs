// Probe for the tree idea screen (2026-12-25). Reads the simulator, changes nothing in it.
//   1. Hand boards: does a tree that breeds on clearing give a planted chain a 5th step?
//   2. Present set, 40 bot games: how long are chains, and how often does a planting reach a clearing?
//   Run under the CPU cap: capped.ps1 -script probe-fifth-step.mjs -dir <this folder> -log <file> (prototypes/keycap-flat)
import os from 'node:os';

const { newGame, playJob } = await import('./balance.mjs');
const { placeStep } = await import(`../../src/economy.js`);
const { placeTree } = await import(`../../src/board.js`);
const { makePacer } = await import(`../dead-paths/pass-1/pacer.mjs`);
os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);

// Same numbers as Elder, only the trigger and the act differ.
const breeder = (on) => ({ name: `Fern on ${on}`, tags: ['flowering'], lifespan: 10, breedAge: 5, breedCooldown: 3,
  rules: [{ when: { on }, reach: { range: 1 }, pick: 1, do: [{ verb: 'change', op: 'create child' }] }] });

function board(title, fourth) {
  const s = newGame({ set: 'groups', seed: 1 });
  s.cfg.mutationChance = 0;
  const kind = (n) => structuredClone(s.pool.find((g) => g.name === n));
  const list = [['Aspen', 1, 2, 3], ['Strangler Fig', 2, 2, 3], ['Oak', 3, 1, 10], ['Rowan', 4, 1, 3], [fourth, 4, 0, 3], ['Yew', 5, 0, 6], ['Cypress', 6, 0, 6]];
  for (const [n, x, y, age] of list) placeTree(s, typeof n === 'string' ? kind(n) : n, x, y, { age, countdown: [9] });
  placeStep(s, kind('Birch'), 0, 2);
  const steps = [];
  for (const e of s.chainLog) (steps[e.wave - 1] ??= []).push(e.name);
  console.log(`${title}: ${steps.length} steps: ${steps.map((x) => x.join(' + ')).join(' > ')}`);
}
board('A. breeds on clearing, in Elder place', breeder('remove'));
board('B. breeds on death', breeder('death'));
board('C. Elder, the set today', 'Elder');

// A chain is all acts linked by waking.
function chains(log) {
  const of = new Map();
  for (const e of log) {
    let chain = null;
    for (const w of e.wakers) {
      const c = of.get(w);
      if (chain && c !== chain) for (const x of c) { chain.push(x); of.set(x, chain); } else chain = c;
    }
    chain ??= [];
    chain.push(e);
    of.set(e, chain);
  }
  return new Set(of.values());
}

const pacer = makePacer();
for (const bot of ['farmer', 'network']) {
  const t = { plantings: 0, clearing: {}, steps: {}, elderWoke: 0, elderActs: {}, games: { planted5: 0 } };
  for (let seed = 1; seed <= 20; seed++) {
    let five = false;
    await playJob({ set: 'groups', bot, seed }, pacer, (s) => {
      t.plantings = (t.byGame ??= new Map()).set(seed, s.stats.placements) && [...t.byGame.values()].reduce((a, b) => a + b, 0);
      for (const c of chains(s.chainLog)) {
        const from = c.some((e) => e.origin === 'player') ? 'planted' : 'year end';
        const n = Math.max(...c.map((e) => e.wave));
        const row = (t.steps[from] ??= {});
        row[n] = (row[n] ?? 0) + 1;
        if (from === 'planted' && n >= 5) five = true;
        if (c.some((e) => e.event === 'remove')) t.clearing[from] = (t.clearing[from] ?? 0) + 1;
        for (const e of c) if (e.name === 'Elder') {
          t.elderActs[from] = (t.elderActs[from] ?? 0) + 1;
          if (c.some((x) => x.wakers.includes(e))) t.elderWoke++;
        }
      }
    });
    if (five) t.games.planted5++;
  }
  console.log(`\n${bot}, 20 games: ${t.plantings} plantings`);
  console.log('  chains by steps', JSON.stringify(t.steps));
  console.log('  chains that reach a clearing', JSON.stringify(t.clearing));
  console.log('  Elder acts', JSON.stringify(t.elderActs), `of which woke somebody: ${t.elderWoke}`);
  console.log(`  games with a planted chain of 5+: ${t.games.planted5} of 20`);
}
await pacer.finish();
console.log('\npacer', JSON.stringify(pacer.report()));
