// Pulls real rows and the word registry from the simulator so the page never drifts from code.
import { writeFileSync } from 'node:fs';
import { itemRows } from '../combolands-sim/src/rows/index.js';
import { WORD_REGISTRY } from '../combolands-sim/src/registry.js';
const DO = ['add', 'boost', 'change', 'activate', 'modify'];
const walk = (o, set) => {
  if (Array.isArray(o)) o.forEach((x) => walk(x, set));
  else if (o && typeof o === 'object') { if (typeof o.word === 'string') set.add(o.word); Object.values(o).forEach((v) => walk(v, set)); }
};
const items = itemRows.map((r) => {
  const s = new Set(); walk(r.rules || [], s);
  const group = r.guild ?? 'Created';
  return { name: r.name, group, do: DO.filter((w) => s.has(w)), note: r.note || '', custom: s.has('custom') };
});
writeFileSync('src/data.json', JSON.stringify({ items, registry: WORD_REGISTRY }, null, 0));
console.log(items.length, 'items;', WORD_REGISTRY.length, 'registry entries');
