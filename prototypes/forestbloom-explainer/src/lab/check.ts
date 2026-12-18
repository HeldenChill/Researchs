// Self-check: node build of this file must print ok. Run: npm run lab:check
import { botMove, bestCell, clone, exampleBoard, grownBoard, plant, season, singleBoard, newBoard } from './engine';
import { scoreD } from './scored';
const eq = (a: any, b: any, m: string) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${m}: got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`); };
// Shape D: spec worked example R -> A -> B, 10 points each, x1.5, x2, x1.5: B 15, A 50, R 90.
eq(scoreD([{ step: 1, points: 10, mult: 1.5, wakers: [] }, { step: 2, points: 10, mult: 2, wakers: [0] }, { step: 3, points: 10, mult: 1.5, wakers: [1] }]).value, [90, 50, 15], 'D chain');
// Convergence: C woken by A and B in one wave, 10 points x1 -> m 2, value 20, each waker absorbs 10.
const cv = scoreD([{ step: 1, points: 0, mult: 1, wakers: [] }, { step: 1, points: 0, mult: 1, wakers: [] }, { step: 2, points: 10, mult: 1, wakers: [0, 1] }]);
eq([cv.value, cv.total], [[10, 10, 20], 20], 'D converge');
eq(scoreD([{ step: 1, points: 30, mult: 2, wakers: [] }]).total, 60, 'root has no wakers');
const ex = plant(exampleBoard(), 'Willow', 0, 5);
for (const f of ex.fires) console.log(f.step, f.name, f.event, f.does, f.points, f.boost, f.totalPoints, f.totalMult, 'parent', f.parent);
eq([ex.reactions.length, ex.reactions[0].points, ex.reactions[0].mult, ex.vitality, ex.today], [1, 190, 6.5, 1235, 360], 'example');
eq(ex.fires.map((f) => `${f.step}${f.name}`).sort(), ['1Aspen', '2Fig', '2Hawthorn', '2Oak', '3Rowan', '4Elder', '5Hawthorn'], 'fires');
const one = season(singleBoard());
eq([one.reactions.length, one.vitality, one.today], [1, 60, 60], 'single: same as today');
eq(plant(newBoard(), 'Oak', 3, 3).vitality, 0, 'empty board');
for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) for (const n of [20, 32, 44]) {
  const g = grownBoard(seed, n), b = bestCell(g, 'Birch');
  if (!b) { console.log('grown', seed, n, 'full'); continue; }
  const s = plant(clone(g), 'Birch', b.x, b.y);
  if (s.fires.some((f) => f.step > 1 && f.parent < 0)) throw new Error('lost cause');
  console.log('grown', seed, n, 'trees', g.trees.length, 'steps', s.steps, 'fires', s.fires.length, 'V', s.vitality, 'today', s.today, 'season fires', season(clone(g)).fires.length);
}
// The step-by-step farmer must play exactly like the simulator's farmer.
for (const seed of [1, 2, 3]) {
  const a = grownBoard(seed, 10), b = newBoard(seed);
  for (let i = 0; i < 10; i++) { while (botMove(b)); season(b); }
  eq([b.vitality, b.trees.length, b.store.length], [a.vitality, a.trees.length, a.store.length], 'farmer seed ' + seed);
}
console.log('ok');
