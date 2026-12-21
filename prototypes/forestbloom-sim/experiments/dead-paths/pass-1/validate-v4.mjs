// Data-only validation of the replacement setups. Imports pure helpers only (reach geometry, sentence grammar);
// never builds a game state or runs the engine. Writes evidence-v4/inputs.json and validation.json.
// Run: node validate-v4.mjs   (exit 1 if any setup fails or any negative test is not rejected)
import fs from 'node:fs';
import crypto from 'node:crypto';
import { covers } from '../../../src/reach.js';
import { validateSentence, ruleToSentence } from '../../../src/vocab.js';
import { SETUPS, PAIRS, OLD_MISTAKES, BAD_PAIR } from './setups-v4.mjs';

const ENGINE_EVENTS = ['neighbor planted', 'death', 'remove', 'activate', 'birth']; // emitted in waves.js, season.js, economy.js, boardbreed.js
const inReach = (src, t, reach) => covers(reach, t.x - src.x, t.y - src.y);
const tagHit = (rule, t) => !rule.filter || rule.filter.tags.some((g) => t.tags.includes(g));

export function validate(s) {
  const e = [], seasons = s.schedule.filter((a) => a.do === 'endSeason').length;
  const c = s.cfg;
  if (c.boardSize !== 5 || c.chainMode !== 'waves' || c.scoring !== 'd' || c.soilModel !== 'scalar' || c.seasonMode !== 'multi' || c.mutationChance !== 0) e.push('cfg must be 5x5, waves, Shape D, scalar soil, multi, mutation 0');
  if (seasons > 6) e.push(`more than 6 seasons (${seasons})`);
  const cells = new Set();
  s.trees.forEach((t, i) => {
    const r = t.rule, at = `tree ${i} ${t.name}`;
    if (t.x < 0 || t.y < 0 || t.x >= c.boardSize || t.y >= c.boardSize) e.push(`${at}: off board`);
    if (cells.has(`${t.x},${t.y}`)) e.push(`${at}: cell taken twice`); cells.add(`${t.x},${t.y}`);
    if (!t.tags?.length) e.push(`${at}: no tags`);
    if ('on' in r.when && !ENGINE_EVENTS.includes(r.when.on)) e.push(`${at}: runtime event "${r.when.on}" is never emitted (engine names: ${ENGINE_EVENTS.join(', ')})`);
    if (!r.do?.length) e.push(`${at}: empty action list`);
    if (r.do?.some((d) => d.to === 'soil' || d.to === 'potential')) e.push(`${at}: soil writer`);
    const g = validateSentence(ruleToSentence(r));
    if (!g.ok) e.push(`${at}: grammar: ${g.errors.join('; ')}`);
    if (r.when.every) {
      let n = r.when.every;
      for (const src of s.trees) if (src !== t && src.rule.when.always && inReach(src, t, src.rule.reach) && tagHit(src.rule, t))
        for (const d of src.rule.do) if (d.verb === 'modify' && d.what === 'timer') n += d.by;
      n = Math.max(1, n);
      if (!(Number.isInteger(t.countdown) && t.countdown >= 1 && t.countdown <= n)) e.push(`${at}: countdown ${t.countdown} outside 1..${n} (effective period)`);
    } else if (t.countdown !== undefined) e.push(`${at}: countdown on a rule without every`);
    if (r.do?.some((d) => d.op === 'create child')) {
      const partners = s.trees.filter((p) => p !== t && inReach(t, p, r.reach) && tagHit(r, p));
      if (partners.length !== 1) e.push(`${at}: forced birth needs exactly one eligible living partner, found ${partners.length}`);
      for (const p of partners) if (!p.rule.do?.length) e.push(`${at}: breeding partner ${p.name} has an empty action list (breed.js reads doSteps[0])`);
    }
    if (t.age + seasons > t.breedAge) e.push(`${at}: could become board-breeding ready (age ${t.age} + ${seasons} seasons > breedAge ${t.breedAge})`);
  });
  // Placements: cell, card, payment, cost (first placement free, then 1, 2 ... per season; energyYield 1).
  let season = -1, placed = 0;
  const used = new Set(), occupied = new Set(cells);
  for (const a of s.schedule) {
    if (a.do === 'startSeason') { season++; placed = 0; continue; }
    if (a.do !== 'play') continue;
    const at = `play ${a.id} at ${a.x},${a.y}`;
    if (occupied.has(`${a.x},${a.y}`) && !a.expectOccupiedAtSetup) e.push(`${at}: cell occupied at setup`);
    const cardOk = s.store.find((x) => x.id === a.id);
    if (!cardOk || used.has(a.id)) e.push(`${at}: card missing or reused`);
    else if (!(cardOk.bornSeason < season)) e.push(`${at}: card not usable this season`);
    for (const p of a.pay) { const x = s.store.find((y) => y.id === p); if (!x || used.has(p) || p === a.id || !(x.bornSeason < season)) e.push(`${at}: bad payment ${p}`); }
    if (a.pay.length < placed) e.push(`${at}: payment ${a.pay.length} below cost ${placed}`);
    used.add(a.id); a.pay.forEach((p) => used.add(p)); occupied.add(`${a.x},${a.y}`); placed++;
  }
  for (const x of s.store) { const g = validateSentence(ruleToSentence(x.genome.rules[0])); if (!g.ok || !x.genome.rules[0].do.length) e.push(`store card ${x.id}: invalid genome`); }
  return e;
}

// Every leaf path where two setups differ.
function diff(a, b, path = [], out = []) {
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) { if (JSON.stringify(a) !== JSON.stringify(b)) out.push({ path: path.join('.'), a, b }); return out; }
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(a[k], b[k], [...path, k], out);
  return out;
}
const startsWith = (p, prefix) => p === prefix || p.startsWith(`${prefix}.`);
function pairCheck(a, b) {
  const prefix = a.intervention.join('.');
  const d = diff({ ...a, intervention: null }, { ...b, intervention: null });
  const stray = d.filter((x) => !startsWith(x.path, prefix));
  return { intervention: prefix, differences: d, stray, ok: d.length > 0 && stray.length === 0 && a.intervention.join('.') === b.intervention.join('.') };
}

const result = { setups: {}, pairs: {}, negative: {} };
let bad = 0;
for (const [slot, s] of Object.entries(SETUPS)) { const errs = validate(s); result.setups[slot] = errs.length ? errs : 'ok'; if (errs.length) bad++; }
for (const [x, y] of PAIRS) { const p = pairCheck(SETUPS[x], SETUPS[y]); result.pairs[`${x} vs ${y}`] = p; if (!p.ok) bad++; }
for (const [name, s] of Object.entries(OLD_MISTAKES)) { const errs = validate(s); result.negative[name] = { rejected: errs.length > 0, errors: errs }; if (!errs.length) bad++; }
const bp = pairCheck(BAD_PAIR[1], BAD_PAIR[3]);
result.negative['unrelated pair difference'] = { rejected: !bp.ok, stray: bp.stray }; if (bp.ok) bad++;

fs.mkdirSync('evidence-v4', { recursive: true });
const inputs = Object.fromEntries(Object.entries(SETUPS).map(([k, s]) => [k, { sha256: crypto.createHash('sha256').update(JSON.stringify(s)).digest('hex'), setup: s }]));
fs.writeFileSync('evidence-v4/inputs.json', JSON.stringify({ validated: bad === 0, inputs }, null, 1));
fs.writeFileSync('evidence-v4/validation.json', JSON.stringify(result, null, 1));
console.log(JSON.stringify({ failures: bad, setups: result.setups, pairs: Object.fromEntries(Object.entries(result.pairs).map(([k, v]) => [k, v.ok ? `ok (${v.differences.map((d) => d.path).join(', ')})` : v])),
  negative: Object.fromEntries(Object.entries(result.negative).map(([k, v]) => [k, v.rejected ? `rejected: ${(v.errors ?? v.stray.map((s) => s.path)).join(' | ')}` : 'NOT REJECTED'])) }, null, 1));
process.exit(bad ? 1 : 0);
