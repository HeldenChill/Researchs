// Hand-built boards, no bot, no luck. node probe-chains.mjs
// About the set before breeding merged: its Linden still bred when woken.
import { newGame } from './balance.mjs';
import { placeStep, endSeason } from '../../src/economy.js';
import { placeTree } from '../../src/board.js';
import { breed } from '../../src/breed.js';

const game = () => { const s = newGame({ set: 'groups', seed: 1, breedRule: 'coins' }); s.cfg.mutationChance = 0; return s; };
const kind = (s, n) => structuredClone(s.pool.find((g) => g.name === n));
// "Older gives what it does, younger gives when, whom and where": coins does 0, rest 1.
const cross = (s, older, younger) => { const c = [0, 0.9, 0.9, 0.9]; let i = 0; return { ...breed(kind(s, older), kind(s, younger), { next: () => c[i++] ?? 0 }, s.cfg), name: `[${older} x ${younger}]` }; };
function chain(title, list, plantAt) {
  const s = game();
  for (const [n, x, y, age = 3] of list) placeTree(s, Array.isArray(n) ? cross(s, ...n) : kind(s, n), x, y, { age, countdown: [9] });
  placeStep(s, kind(s, 'Birch'), ...plantAt);
  const steps = []; for (const e of s.chainLog) (steps[e.wave - 1] ??= []).push(e.name);
  console.log(`${title}: ${steps.length} steps: ${steps.map((x) => x.join(' + ')).join(' > ')}`);
}
// Birch is planted at 0,2 beside Aspen. Oak at 3,1 is the only tree Fig can reach and kill. Rowan and Elder stand beside it.
const start = [['Aspen', 1, 2], ['Strangler Fig', 2, 2], ['Oak', 3, 1, 8], ['Rowan', 4, 1]], birth = [['Aspen', 1, 2], ['Linden', 2, 2]];
chain('1. death road, Yew beside Elder', [...start, ['Elder', 4, 0], ['Yew', 5, 0]], [0, 2]);
chain('2. birth road, Cypress hears a birth', [...birth, ['Cypress', 3, 2, 8]], [0, 2]);
chain('3. birth road with a bred waker (on birth: wake)', [...birth, [['Aspen', 'Cypress'], 3, 2, 8], ['Yew', 4, 2]], [0, 2]);
chain('4. death road with a bred breeder (on remove: breed), then Cypress', [...start, [['Linden', 'Elder'], 4, 0], ['Cypress', 5, 0, 6]], [0, 2]);

// Life: the year a Linden pays for a forced birth is taken from its genome, and its next child inherits it.
{ const s = game(), l = placeTree(s, kind(s, 'Linden'), 2, 2, { age: 1, countdown: [1] }), o = placeTree(s, kind(s, 'Oak'), 3, 2, { age: 1, countdown: [9] }), lives = [];
  const start = [l.genome.lifespan, o.genome.lifespan];
  for (let i = 0; i < 5; i++) { l.age = o.age = 1; l.countdown = [1]; o.countdown = [9]; endSeason(s); lives.push(s.store.at(-1)?.genome.lifespan); }
  console.log(`life at the start: Linden ${start[0]}, Oak ${start[1]}; children born one after another live ${lives.join(', ')}`); }
