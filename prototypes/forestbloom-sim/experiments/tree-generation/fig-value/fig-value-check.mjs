// node --test fig-value/fig-value-check.mjs
process.env.ENGINE = 'guardtrace';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
process.argv[1] ??= 'x';
const M = await import('./fv-lib.mjs'), old = await import('../audit/fig-crn.mjs');
const { diff, ci } = await import('./explore.mjs');
const { category, RULES } = await import('../audit/lib.mjs');
const res = (f) => new URL(`../results/fig-value/${f}`, import.meta.url), J = (f) => JSON.parse(readFileSync(res(f), 'utf8'));
const at = (r, seed, season, fn) => { let hit = 0; M.walk(r, seed, (s, i, g, rec) => { hit++; fn(s, g, rec); }, [season]); assert.equal(hit, 1); };
test('replay fidelity: traced rollout equals the original rollout; every historical context was verified', () => {
  at('B', 455, 51, (s) => { for (const b of ['sacrifice', 'safe', 'avoid', 'skip', 'actual']) for (const f of ['farmer', 'aware']) assert.deepEqual(M.traced(s, M.FIRST[b], M.FOLLOW[f], 45505101)?.at, old.rollout(s, old.FIRST[b], old.FOLLOW[f], 45505101)?.at, `${f}:${b}`); });
  const v = readdirSync(res('')).filter((f) => /^verify.*jsonl$/.test(f)).flatMap((f) => readFileSync(res(f), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)));
  assert.equal(v.length, 180); assert.ok(v.every((x) => x.checked > 0 && x.bad === 0));
});
test('observation timing: observing changes nothing and does not depend on the random state', () => {
  at('D', 473, 43, (s, g, rec) => { const a = JSON.stringify(s.trees), r = s.rng.state(), o = JSON.stringify([M.observe(s, g, rec), M.observeCell(s, M.CELL.sacrifice(s), g)]);
    assert.equal(s.rng.state(), r); assert.equal(JSON.stringify(s.trees), a); s.rng = M.makeRng(12345); assert.equal(JSON.stringify([M.observe(s, g, rec), M.observeCell(s, M.CELL.sacrifice(s), g)]), o); assert.equal(rec.length, 43); });
});
test('seed separation and frozen scripts', () => {
  const m = J('manifest.json'), R = (x) => { const [a, b] = x.split(' ')[0].split('-').map(Number); return [a, b ?? a]; }, hit = (p, q) => p[0] <= q[1] && q[0] <= p[1];
  const fresh = [R(m.seedsUsedHere.confirmation), R(m.seedsUsedHere.wholeGames)]; assert.ok(!hit(...fresh)); for (const u of m.seedsUsedBefore) for (const f of fresh) assert.ok(!hit(R(u), f), u);
  for (const f of ['fig-value/fv-lib.mjs', 'fig-value/collect.mjs', 'fig-value/confirm.mjs', 'fig-value/explore.mjs', 'fig-value/fullgame.mjs']) assert.equal(createHash('sha256').update(readFileSync(new URL(`../${f}`, import.meta.url))).digest('hex'), m.sha256[f], f);
});
test('duplicate cells: safe and sacrifice on one cell give identical results', () => { at('D', 479, 53, (s) => { assert.equal(M.CELL.safe(s), M.CELL.sacrifice(s)); assert.deepEqual(M.traced(s, M.FIRST.safe, M.FOLLOW.farmer, 9).at, M.traced(s, M.FIRST.sacrifice, M.FOLLOW.farmer, 9).at); }); });
test('missing actions and fallback: no safe cell gives null, and the policy then equals skip', () => {
  let seen = 0; M.walk('A', 1, (s) => { if (M.CELL.safe(s) || seen) return; seen++; assert.equal(M.traced(s, M.FIRST.safe, M.FOLLOW.farmer, 5), null); assert.deepEqual(M.traced(s, M.POLICY.safe, M.FOLLOW.farmer, 5).at, M.traced(s, M.FIRST.skip, M.FOLLOW.farmer, 5).at); }); assert.equal(seen, 1);
  let quiet = 0; M.walk('A', 2, (s) => { if (M.ruleFires(s)) return; quiet++; assert.deepEqual(M.traced(s, M.POLICY.rule, M.FOLLOW.farmer, 5).at, M.traced(s, M.FIRST.skip, M.FOLLOW.farmer, 5).at); }); assert.ok(quiet > 0);
});
test('rule uses the observed cell only', () => { assert.ok(M.ruleFiresObs({ blightHere: 1, young: 0 })); assert.ok(!M.ruleFiresObs({ blightHere: 0, young: 0 })); assert.ok(!M.ruleFiresObs({ blightHere: 1, young: 1 })); assert.ok(!M.ruleFiresObs(null)); });
test('tie mixtures and paired outcomes', () => {
  assert.ok(Number.isNaN(RULES.strict(category([200, 100, 100, 100, 100], [100, 100, 100, 100, 100]))));
  const c = { res: { 'f:a': { at: [[], [9, 99, null]] }, 'f:b': { at: [[], [0, 9, 50]] }, 'f:c': null } }, d = diff(c, 'f', 'a', 'b'); assert.equal(d.n, 2); assert.ok(Math.abs(d.m - Math.log(10)) < 1e-9); assert.equal(diff(c, 'f', 'c', 'b'), null);
  assert.equal(ci([{ seed: 1, v: 0 }, { seed: 2, v: 0 }]).ratio, 1);
});
test('matched hands: both branches are dealt the same hands; hidden mode changes only what follows the choice', () => {
  at('B', 455, 51, (s) => { const o = { hidden: true, matched: true }, a = M.traced(s, M.FIRST.skip, M.FOLLOW.farmer, 77, o), b = M.traced(s, M.FIRST.sacrifice, M.FOLLOW.farmer, 77, o); assert.deepEqual(a.hands, b.hands); });
});
test('exercise page does not leak seeds, groups or outcomes', () => {
  const h = readFileSync(res('exercise/exercise.html'), 'utf8'), k = J('exercise/answer-key.json'); assert.equal(k.length, 12); assert.equal((h.match(/<section>/g) ?? []).length, 12);
  for (const w of ['seed 4', 'roster', 'sacrifice', 'ambiguous', 'ratio', 'NaN', 'undefined', 'null']) assert.ok(!h.includes(w), w); for (const b of ['D479', 'B455', 'B25/19', 'B24/12']) assert.ok(!h.includes(b));
});
