// Golden behaviour snapshot for the reduce phase (plan Task B0). One seeded run per item; any rewrite
// of words must leave every entry exactly the same. The fixture is generated once and never regenerated.
import { registerRows } from './words.js';
import { itemRows, fullRows } from './rows/index.js';
import { arcaneHeld } from './rows/arcane.js';
import { roguesHeld } from './rows/rogues.js';
import { agriculturalHeld } from './rows/agricultural.js';
import { maritimeHeld } from './rows/maritime.js';
import { createdHeld } from './rows/created.js';
import { civicHeld } from './rows/civic.js';
import { commercialHeld } from './rows/commercial.js';
import { martialHeld } from './rows/martial.js';
import { frontierHeld } from './rows/frontier.js';
import { councilRows, councilHeld } from './rows/council.js';
import { modifierRows, modifierHeld } from './rows/modifiers.js';
import { makeIsland } from './island.js';
import { seat, equip } from './state.js';
import { greedyAgent, playRun } from './agents.js';

// Same rows as test/samples/_setup.js pass3: every item row plus held rows.
const held = [...arcaneHeld, ...roguesHeld, ...agriculturalHeld, ...maritimeHeld, ...createdHeld, ...civicHeld,
  ...commercialHeld, ...martialHeld, ...frontierHeld, ...councilHeld, ...modifierHeld];
const TOWN = ['score', 'gold', 'potions', 'blueprints', 'votes', 'upgrades', 'heirloomValue', 'heirlooms', 'paints', 'packs', 'rerolls', 'removes'];

export function goldenRuns({ weeks = 20, only = null } = {}) {
  registerRows([...itemRows, ...held]);
  const council = new Set(councilRows.map((r) => r.name));
  const modifier = new Set(modifierRows.map((r) => r.name));
  const buildings = fullRows.map((r) => r.name);
  const items = itemRows.map((r) => r.name).filter((n) => !only || only.includes(n)).sort();
  return items.map((item) => {
    const s = makeIsland({ w: 12, h: 12, seed: 7, variant: 'dense' });
    const offboard = council.has(item) || modifier.has(item);
    if (council.has(item)) seat(s, item, 'council');
    if (modifier.has(item)) equip(s, item);
    // A building or created kind is always in the hand, plus 2 seeded others; off-board items get 3 seeded buildings.
    const draw = (st) => {
      const others = [0, 1, 2].map(() => st.rng.pick(buildings));
      return offboard ? others : [item, others[0], others[1]];
    };
    // A councillor gets a vote as its move every 4th week, so vote and minVotes rules run.
    const agent = (st, hand) => (council.has(item) && st.week % 4 === 0 ? { vote: item } : greedyAgent(st, hand));
    const run = playRun(s, agent, weeks, draw);
    return { item, scores: run.weeks.map((w) => w.score), logLength: s.log.length, town: TOWN.map((k) => s[k]) };
  });
}
