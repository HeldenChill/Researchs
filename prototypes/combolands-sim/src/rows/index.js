import { registerRows } from '../words.js';
import { industrialRows } from './industrial.js';
import { neutralRows } from './neutral.js';

export const allRows = [...industrialRows, ...neutralRows];
registerRows(allRows);
