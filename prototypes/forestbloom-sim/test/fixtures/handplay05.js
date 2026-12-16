// Start board of docs/explorations/forest-bloom-word-game/05-hand-play.md, in placement order.
import { makeState, placeTree } from '../../src/board.js';
import { presetByName } from '../../src/presets.js';
import { CONFIG } from '../../src/config.js';

export function handplayStart() {
  const s = makeState(1, { ...CONFIG, boardSize: 6, fireCap: 2, seedlingCap: 1, breedMode: 'hand' }); // 05 was played with these rules
  placeTree(s, presetByName('Oak'), 2, 2, { age: 2, countdown: [1] });
  placeTree(s, presetByName('Birch'), 1, 2, { age: 3 });
  placeTree(s, presetByName('Aspen'), 3, 2, { age: 1, countdown: [1] });
  placeTree(s, presetByName('Aspen'), 3, 3, { age: 1, countdown: [2] });
  placeTree(s, presetByName('Linden'), 2, 3, { age: 1, countdown: [1] });
  placeTree(s, presetByName('Rowan'), 1, 3, { age: 1, countdown: [1] });
  placeTree(s, presetByName('Willow'), 2, 1, { age: 1 });
  return s;
}
