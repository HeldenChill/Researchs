// Numbers of the Research section, counted from the saved tree sandbox games. Writes src/research.json.
//   node research-data.mjs
// The page never types a result: this file counts it, test/research.test.mjs holds the counts to the written report.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gain, limits, setKey, share, singles } from '../forestbloom-sim/experiments/tree-groups/sandbox.mjs';
import { NEW_TREES } from '../forestbloom-sim/experiments/tree-groups/sandbox-trees.mjs';
import { mean, median, steps } from '../forestbloom-sim/experiments/tree-groups/breed-rule.mjs';

const GAMES = new URL('../forestbloom-sim/experiments/tree-groups/evidence/sandbox.jsonl', import.meta.url);
export const rows = () => readFileSync(GAMES, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));

export const WINNER = [['Elder', 'Maple on planting'], ['Yew', 'Planting breeder']];
export const CALM = [['Elder', 'Maple on planting'], ['Rowan', 'Planting waker'], ['Cypress', 'Mushroom']];
const QUICK = ['farmer', 'network'], BOTS = [...QUICK, 'scorer'];

const pct = (x) => Math.round(100 * x);
const one = (x) => Number(x.toFixed(1)); // as the report prints it
const of = (list, set, bot) => list.filter((r) => r.set === set && r.bot === bot);
const shareOf = (list, set, bot) => pct(mean(of(list, set, bot).map(share)));
const chainsOf = (list, set, bot) => one(mean(of(list, set, bot).map(steps(3))));
const score = (list, set, bot) => Number(limits(list, set, bot)[0].value.slice(2));
const inside = (list, set) => QUICK.every((bot) => limits(list, set, bot).every((v) => v.ok));

export function summarize(all) {
  const early = all.filter((r) => r.seed <= 20), late = all.filter((r) => r.seed > 100); // new seeds never chose a set
  const win = setKey(WINNER), calm = setKey(CALM);
  const single = singles().map(setKey), grouped = [...new Set(early.map((r) => r.set).filter((k) => k.includes('+')))];
  const both = (f) => [f(''), f(win)];
  const net = (set) => of(late, set, 'network');
  return {
    games: all.length,
    cut: all.filter((r) => r.stopped).length,
    winner: WINNER,
    calmSwaps: CALM,
    answered: BOTS.map((bot) => ({ bot, today: shareOf(late, '', bot), set: shareOf(late, win, bot) })),
    screen: { singles: single.length, singlesInside: single.filter((k) => inside(early, k)).length, groups: grouped.length, groupsInside: grouped.filter((k) => inside(early, k)).length },
    // Largest gain first. `+ 0` turns -0 into 0, which JSON would do anyway.
    trees: Object.keys(NEW_TREES).map((name) => {
      const keys = single.filter((k) => k.endsWith(`:${name}`));
      return { name, gain: Math.round(100 * mean(keys.map((k) => mean(QUICK.map((bot) => gain(early, k, bot).mean))))) + 0, inside: keys.filter((k) => inside(early, k)).length, places: keys.length };
    }).sort((a, b) => b.gain - a.gain),
    price: {
      score: BOTS.map((bot) => score(late, win, bot)),
      chains: BOTS.map((bot) => both((set) => chainsOf(late, set, bot))),
      bred: both((set) => pct(median(net(set).filter((r) => r.vitality).map((r) => (r.made.hybrid ?? 0) / r.vitality)))), // games with points
      oneSort: both((set) => pct(median(net(set).map((r) => r.topSort)))),
      plantings: both((set) => Math.round(mean(net(set).map((r) => r.plantings)))),
      zero: both((set) => net(set).filter((r) => !r.vitality).length),
    },
    calm: { answered: QUICK.map((bot) => shareOf(early, calm, bot)), score: QUICK.map((bot) => score(early, calm, bot)), chains: [chainsOf(early, '', 'farmer'), chainsOf(early, calm, 'farmer')] },
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL('./src/research.json', import.meta.url), `${JSON.stringify(summarize(rows()), null, 1)}\n`);
  console.log('wrote src/research.json');
}
