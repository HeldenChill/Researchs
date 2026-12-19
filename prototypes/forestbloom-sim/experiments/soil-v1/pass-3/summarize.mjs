import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { cases, followup, mainArms, extraArms, groups, deltas } from './run.mjs';
import { med, table } from '../lib.mjs';

const rows = ['games.jsonl', 'followup.jsonl'].flatMap(file =>
  readFileSync(new URL(file, import.meta.url), 'utf8').trim().split('\n').map(s => JSON.parse(s)));
assert.deepEqual(rows.map(r => [r.seed, r.bot, r.delta, r.arm]), cases.concat(followup));
const residual = Math.max(...rows.flatMap(r => [Math.abs(r.residP), Math.abs(r.residMc)]));
assert.ok(residual < 1e-6);
const pct = n => Number((100 * n).toFixed(1)) + '%';
const section = [], paired = [];
for (const bot of Object.keys(groups)) for (const delta of deltas) {
  const arms = bot === 'farmer' || delta === 0.75 ? mainArms.concat(extraArms) : mainArms;
  const get = arm => rows.filter(r => r.bot === bot && r.delta === delta && r.arm === arm);
  for (const arm of arms) {
    const data = get(arm), m = f => med(data.map(f));
    assert.ok(data.every(r => r.V > 0 && r.seasons === (bot === 'farmer' ? 80 : 40)));
    section.push([bot, delta, arm, Math.round(m(r => r.V)), pct(m(r => r.unused / r.supply)),
      m(r => r.unused).toFixed(1), m(r => r.unusedNeverAimed).toFixed(1), m(r => r.aimed),
      m(r => r.transferred).toFixed(1), m(r => r.converted).toFixed(1), m(r => r.depleted).toFixed(1),
      pct(med(data.filter(r => r.attempts).map(r => r.empty / r.attempts))), data.filter(r => !r.attempts).length]);
  }
  const comparisons = arms.slice(1).map(a => [a, 'baseline']).concat([['both', 'wide'], ['both', 'half']]);
  for (const [variant, reference] of comparisons) {
    const a = get(variant), b = get(reference);
    const diff = f => a.map((v, i) => f(v, b[i]));
    const same = key => diff((v, ref) => v[key] === ref[key]).filter(Boolean).length;
    const gains = diff((v, ref) => v.V / ref.V - 1);
    const wins = gains.filter(v => v > 1e-9).length, losses = gains.filter(v => v < -1e-9).length;
    assert.ok(diff((v, ref) => v.seed === ref.seed && v.initial === ref.initial).every(Boolean));
    if (bot === 'farmer') {
      assert.equal(same('boards'), a.length);
      assert.equal(same('hands'), a.length);
      if (variant === 'half') assert.ok(diff((v, ref) => v.deathDeposited === ref.deathDeposited / 2).every(Boolean));
    }
    paired.push([bot, delta, variant, reference, pct(med(gains)), wins + '/' + (a.length - wins - losses) + '/' + losses,
      pct(Math.min(...gains)), pct(Math.max(...gains)), med(diff((v, ref) => v.converted - ref.converted)).toFixed(1),
      med(diff((v, ref) => v.unused / v.supply - ref.unused / ref.supply)).toFixed(4),
      same('hands'), same('boards')]);
  }
}
const text = [
  '# Supply and access results',
  rows.length + ' games. Maximum absolute ledger residual ' + residual.toExponential(2) + '.',
  '## Paired differences by seed',
  'W/T/L compares Vitality. Unused share is a fraction of supply. All changes are medians of within-seed differences or relative gains.',
  table(['Bot', 'δ', 'Variant', 'Reference', 'V change', 'W/T/L', 'Min', 'Max', 'P converted change', 'Unused share change', 'Same hands', 'Same boards'], paired),
  '## Medians by group',
  'Untargeted P is final Potential on cells no converter targeted. Empty is the fraction of converter targets without stock among games with attempts. The last column counts games without attempts.',
  table(['Bot', 'δ', 'Group', 'V', 'Unused share', 'Unused P', 'Untargeted P', 'Cells targeted', 'P moved', 'P converted', 'Mc spent', 'Empty', 'No attempts'], section),
].join('\n\n');
writeFileSync(new URL('results.md', import.meta.url), text + '\n');
