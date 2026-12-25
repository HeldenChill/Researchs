// Numbers of the Research section, counted from the saved tree sandbox games. Writes src/research.json.
//   node research-data.mjs
// The page never types a result: this file counts it, test/research.test.mjs holds the counts to the written report.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gain, limits, setKey, share, singles, wins } from '../forestbloom-sim/experiments/tree-groups/sandbox.mjs';
import { NEW_TREES } from '../forestbloom-sim/experiments/tree-groups/sandbox-trees.mjs';
import { mean, median, steps } from '../forestbloom-sim/experiments/tree-groups/breed-rule.mjs';
import { EVENT_TREES, EVENTS, NAME, eventOf, gain as eventGain, inside as eventInside, missed, shareOf as eventShare, wins as eventWins } from '../forestbloom-sim/experiments/tree-groups/events.mjs';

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

// Chains of 4+ steps, and how every played set stands: farmer plants no bred seed. Seeds 1 to 20 chose the sets.
const mean2 = (x) => Number(x.toFixed(2));
function longChains(all, early, late) {
  const farmer = (set) => of(late, set, 'farmer'), sides = [farmer(''), farmer(setKey(WINNER))];
  const played = [...new Set(early.map((r) => r.set))].filter((k) => k && QUICK.every((bot) => of(early, k, bot).length === 20));
  const point = (k) => ({ answered: shareOf(early, k, 'farmer'), four: mean2(mean(of(early, k, 'farmer').map(steps(4)))) });
  const kept = (k) => QUICK.every((bot) => [4, 5].every((n) => mean(of(early, k, bot).map(steps(n))) >= mean(of(early, '', bot).map(steps(n)))));
  return {
    long: { games: sides[0].length, withFour: sides.map((g) => g.filter((r) => steps(4)(r) > 0).length), fourPerGame: sides.map((g) => one(mean(g.map(steps(4))))) },
    map: { today: point(''), winner: point(setKey(WINNER)), sets: played.map((k) => ({ ...point(k), inside: inside(early, k) })) },
    // One swap, passes on the choosing games, and keeps chains of 4+ and 5+ for both bots. Picked after looking.
    keep: singles().filter((s) => { const k = setKey(s); return played.includes(k) && wins(early, k) && kept(k); })
      .map(([[out, into]]) => ({ out, into, ...point(setKey([[out, into]])) })),
  };
}

// Death, birth, clearing and wake: today, the best set per event on new seeds, and the twelve trees.
const EVENT_GAMES = new URL('../forestbloom-sim/experiments/tree-groups/evidence/events.jsonl', import.meta.url);
function eventSummary() {
  const all = readFileSync(EVENT_GAMES, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const early = all.filter((r) => r.seed <= 20), late = all.filter((r) => r.seed > 100);
  const keys = (list) => [...new Set(list.map((r) => r.set).filter(Boolean))];
  return {
    games: all.length,
    today: ['neighbor planted', ...EVENTS].map((e) => ({ name: NAME[e], times: Math.round(mean(of(early, '', 'farmer').map((r) => r.events[e][0]))), answered: QUICK.map((bot) => pct(eventShare(of(late, '', bot), e))) })),
    best: EVENTS.map((e) => {
      const key = keys(late).find((k) => !k.includes('+') && eventOf(k.split(':')[1]) === e), [out, into] = key.split(':');
      return {
        event: NAME[e], out, into,
        answered: QUICK.map((bot) => [pct(eventShare(of(late, '', bot), e)), pct(eventShare(of(late, key, bot), e))]),
        gain: QUICK.map((bot) => pct(eventGain(late, key, bot, e).mean)),
        score: QUICK.map((bot) => score(late, key, bot)),
        missed: QUICK.map((bot) => missed(late, key, bot)),
        wins: eventWins(late, key, e),
      };
    }),
    trees: Object.entries(EVENT_TREES).map(([name, rule]) => {
      const places = keys(early).filter((k) => k.endsWith(`:${name}`));
      return { name, rule, inside: places.filter((k) => eventInside(early, k)).length, places: places.length };
    }),
  };
}

export function summarize(all) {
  const early = all.filter((r) => r.seed <= 20), late = all.filter((r) => r.seed > 100); // new seeds never chose a set
  const win = setKey(WINNER), calm = setKey(CALM);
  const single = singles().map(setKey), grouped = [...new Set(early.map((r) => r.set).filter((k) => k.includes('+')))];
  const both = (f) => [f(''), f(win)];
  const net = (set) => of(late, set, 'network');
  return {
    events: eventSummary(),
    ...longChains(all, early, late),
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
