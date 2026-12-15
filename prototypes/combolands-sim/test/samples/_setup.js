// Shared setup for sample tests: register the Pass 2 slice plus every Pass 3 row, held rows included.
import { registerRows } from '../../src/words.js';
import { allRows } from '../../src/rows/index.js';
import { arcaneRows, arcaneHeld } from '../../src/rows/arcane.js';
import { roguesRows, roguesHeld } from '../../src/rows/rogues.js';
import { agriculturalRows, agriculturalHeld } from '../../src/rows/agricultural.js';
import { maritimeRows, maritimeHeld } from '../../src/rows/maritime.js';
import { createdRows, createdHeld, houseRows } from '../../src/rows/created.js';
import { civicRows, civicHeld } from '../../src/rows/civic.js';
import { commercialRows, commercialHeld } from '../../src/rows/commercial.js';
import { martialRows, martialHeld } from '../../src/rows/martial.js';
import { frontierRows, frontierHeld } from '../../src/rows/frontier.js';
import { councilRows, councilHeld } from '../../src/rows/council.js';
import { modifierRows, modifierHeld } from '../../src/rows/modifiers.js';
export const pass3 = [...allRows, ...arcaneRows, ...arcaneHeld, ...roguesRows, ...roguesHeld,
  ...agriculturalRows, ...agriculturalHeld, ...maritimeRows, ...maritimeHeld, ...createdRows, ...createdHeld, ...houseRows,
  ...civicRows, ...civicHeld, ...commercialRows, ...commercialHeld,
  ...martialRows, ...martialHeld, ...frontierRows, ...frontierHeld,
  ...councilRows, ...councilHeld, ...modifierRows, ...modifierHeld];
export const withRows = (extra = []) => registerRows([...pass3, ...extra]);
export const reset = () => registerRows(allRows);
