import { registerRows } from '../words.js';
import { industrialRows } from './industrial.js';
import { neutralRows } from './neutral.js';
import { arcaneRows } from './arcane.js';
import { roguesRows } from './rogues.js';
import { agriculturalRows } from './agricultural.js';
import { maritimeRows } from './maritime.js';
import { createdRows, houseRows } from './created.js';
import { civicRows } from './civic.js';
import { commercialRows } from './commercial.js';
import { martialRows } from './martial.js';
import { frontierRows } from './frontier.js';
import { councilRows } from './council.js';
import { modifierRows } from './modifiers.js';

export const allRows = [...industrialRows, ...neutralRows];
registerRows(allRows);

// Pass 3 (CL-8): every Combolands item as rows. allRows stays the 27-row Pass 2 slice.
export const fullRows = [...allRows, ...arcaneRows, ...roguesRows, ...agriculturalRows, ...maritimeRows, ...civicRows, ...commercialRows, ...martialRows, ...frontierRows, ...createdRows, ...houseRows];

// Items with no tile (CL-17 P5-a): councillors and modifiers with source text. Kept apart so building totals stay 132.
export const itemRows = [...fullRows, ...councilRows, ...modifierRows];
