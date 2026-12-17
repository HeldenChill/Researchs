# Forest_Bloom vocabulary grammar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task (project rule: no subagent-driven-development). Steps use checkbox (`- [ ]`) syntax for tracking. Tick a box only when observed; otherwise write PENDING with the reason.

**Goal:** Make the approved 23-word vocabulary the single authority: doc 12 on paper, the explainer showing every word, and `src/vocab.js` that validates every tree genome, world sentence and player sentence as data, with zero change to sim results.

**Architecture:** Paper first (doc 12, owner gate). Then `vocab.js` holds the word registry, a strict sentence validator, a translator from engine genomes to sentences, and the 13 world + 3 player sentences as data. The engine is untouched: the validator reads engine genomes through the translator. The explainer imports `vocab.js` so word cards come from the same data.

**Tech Stack:** Node ESM, `node --test` (sim); TypeScript + Motion Canvas 3.17 + esbuild, puppeteer-core screenshot check (explainer).

**Spec:** `.cursor/plans/design/2026-12-17-forest-bloom-vocabulary-grammar.md` (approved 2026-12-17, O1 to O3 answered in section 9).

## Global Constraints

- No sim or tuning change. No file in `prototypes/forestbloom-sim/src/` changes except the new `vocab.js`. No existing test or fixture in `test/` changes. Baseline 88 tests must stay green with identical expected values.
- Word count is exactly 23; `mature` is merged out; `neighbor planted` and `deadwood` are values, not words.
- Sentence slot order: ACTOR, WHEN, CONDITION, REACH, KIND, FILTER, SELECT, DO (AMOUNT, TO inside DO steps).
- Actors: `tree`, `world`, `player`. Events: `planted`, `death`, `remove`, `activate`, `birth`, `choose`. Places: `board`, `hand`, `store`, `pool`. Kinds: `trees`, `snags`, `cells`, `cards`. Counters: `vitality`, `soil`, `energy`, `age`, `lifespan`, `cooldown`, `placements`. Choosers: `random`, `oldest`, `player`.
- O1: only `world` sentences may carry one `then` clause (`REACH KIND FILTER`); no new word.
- O2: lifespan cost appears only in W7, applies only to births from a tree sentence; Linden's tree sentence has no lifespan step.
- O3: breeding pair order stays law L11; visible part is `pick 1 by oldest`.
- Explainer stays one self-contained HTML built from `prototypes/forestbloom-explainer/page.html`; still SVG; per-verb colours, highlight keeps original colour, bright outlines.
- Commit on branch `feat/forestbloom-economy` only; no push, no merge.

## Review Focus

1. Mutated child genomes (mutation steps `pick` to 2 or `all`, `on` to any trigger, reach to `range 3`/`roots`) must all translate and validate; pinned by Task 3 test `every bred child validates`.
2. Strict validator must reject unknown keys and typos (`evry`, verb `grow`), not ignore them; pinned by Task 2 test `unknown keys and values rejected`.
3. `then` clause in a tree or player sentence must be rejected (O1 is world-only); pinned by Task 2 test `then only in world sentences`.
4. Translator must not mutate the engine genome (engine keeps running on it); pinned by Task 3 test `translator does not mutate input`.
5. `every 0` or negative must be rejected (law L9 minimum 1), while P3 with an empty DO is accepted; pinned by Task 2 tests `every N at least 1` and `player end season has no step`.

---

### Task 0: Baseline

**Files:** none changed except the design status line.

- [ ] **Step 1:** `git branch --show-current` prints `feat/forestbloom-economy`; `git status --short` shows only the files listed in the session note as uncommitted.
- [ ] **Step 2:** In `prototypes/forestbloom-sim` run `npm test`. Expected: `# pass 88`, `# fail 0`.
- [ ] **Step 3:** In the design doc line 3 change `Status: draft, awaiting owner approval.` to `Status: approved by owner 2026-12-17.`
- [ ] **Step 4: Commit**

```bash
git add .cursor/plans/design/2026-12-17-forest-bloom-vocabulary-grammar.md .cursor/plans/implement/2026-12-17-forest-bloom-vocabulary-grammar.md memory/2026-12-17-forest-bloom-economy-vocabulary-session.md memory/2026-12-17-forest-bloom-seed-energy.md .cursor/playbooks/playbook-decompose-game-to-logical-space.md CLAUDE.md
git commit -m "docs(forest-bloom): approve vocabulary grammar design and plan"
```

### Task 1: Doc 12 on paper (OWNER GATE after)

**Files:**
- Create: `docs/explorations/forest-bloom-word-game/12-vocabulary-grammar.md`
- Modify: `02-word-set.md`, `06-word-expansion-1.md`, `09-reaction-presets.md` (top banner only), `README.md` (index line)

- [ ] **Step 1:** Write doc 12 for a designer reader (problem first, per owner memory): why one sentence shape (behaviours hidden in code had no word); the slot strip as a Mermaid `flowchart LR` (labels without `()`, `->`, `#`); the 23 words grouped by slot with meaning and one example sentence each; tree, world and player sentence tables from design section 5 with O1 two-reach W4 written as `... in board, snags, tags blight, then range 1, trees, tags mine: remove; modify tags blight + mine`; Linden sentence without lifespan step and W7 carrying it (O2); laws L1 to L12; a "composite checks" table (plant, draw, sacrifice, mature, snag rot, soil bonus, self reach). End with a discussion board of open items with IDs (none open now; list "phrases, approach C, after playtest" as deferred).
- [ ] **Step 2:** Add at the top of 02, 06, 09: `> Superseded for vocabulary by [12-vocabulary-grammar.md](12-vocabulary-grammar.md) (2026-12-17). Kept for history.` Add doc 12 line to `README.md` index.
- [ ] **Step 3:** Check: `grep -c "^| FBW-" 12-vocabulary-grammar.md` prints `23`.
- [ ] **Step 4: Commit** `docs(forest-bloom): doc 12 vocabulary and sentence grammar`
- [ ] **Step 5: OWNER GATE.** Stop. Owner reads doc 12. Continue only on approval.

### Task 2: Word registry and strict validator

**Files:**
- Create: `prototypes/forestbloom-sim/src/vocab.js`
- Test: `prototypes/forestbloom-sim/test/vocab.test.js`

**Interfaces:**
- Produces:
  - `WORDS: Array<{ id: string, word: string, slot: 'WHEN'|'CONDITION'|'REACH'|'KIND'|'FILTER'|'SELECT'|'DO'|'AMOUNT'|'TO', status: 'kept'|'widened'|'new', meaning: string }>`; ids and wording copied from design section 4.
  - `VALUES: { actors, events, places, kinds, counters, choosers }` arrays from Global Constraints.
  - `validateSentence(s: Sentence): { ok: boolean, errors: string[] }`.
  - Sentence shape (all keys other than listed are errors):

```js
{ actor, when: { every: N } | { always: true } | { on: Event },
  condition?: [{ of: 'self'|'target', counter, reaches: number | { read, times?, plus? }, not?: true }],
  reach: { range: 0|1|2|3|'all' } | { roots: true } | { in: Place[] } | { event: true },
  kind?: Kind, filter?: { tags: string[] }, select?: { pick: number|'handSize', by: Chooser },
  then?: { reach, kind?, filter? },                     // world only (O1)
  do: [{ verb: 'add'|'boost'|'change'|'activate'|'modify',
         op?: 'remove'|'create child'|'create copy',    // required iff verb change
         what?: 'timer'|'tags',                         // required iff verb modify
         amount?: number | string[] | { read, times?, plus? }, to?: Counter|Place }] }
```

- [ ] **Step 1: Write failing tests**

```js
test('23 words, mature merged out', () => {
  assert.equal(WORDS.length, 23);
  assert.ok(!WORDS.some((w) => w.word.startsWith('mature')));
  assert.ok(!WORDS.some((w) => ['neighbor planted', 'deadwood'].includes(w.word)));
  assert.equal(new Set(WORDS.map((w) => w.id)).size, 23);
});
test('new words FBW-19 to FBW-24, pick widened', () => {
  const st = (id) => WORDS.find((w) => w.id === id).status;
  for (const id of ['FBW-19', 'FBW-20', 'FBW-21', 'FBW-22', 'FBW-23', 'FBW-24']) assert.equal(st(id), 'new', id);
  assert.equal(st('FBW-11'), 'widened');
});
const oak = { actor: 'tree', when: { every: 2 }, reach: { range: 1 }, kind: 'trees',
  filter: { tags: ['broadleaf'] }, do: [{ verb: 'add', amount: 10 }] };
test('valid Oak sentence', () => assert.deepEqual(validateSentence(oak), { ok: true, errors: [] }));
test('unknown keys and values rejected', () => {
  assert.equal(validateSentence({ ...oak, evry: 2 }).ok, false);
  assert.equal(validateSentence({ ...oak, do: [{ verb: 'grow' }] }).ok, false);
  assert.equal(validateSentence({ ...oak, when: { on: 'neighbor planted' } }).ok, false);
  assert.equal(validateSentence({ ...oak, do: [{ verb: 'change' }] }).ok, false);   // op missing
  assert.equal(validateSentence({ ...oak, do: [{ verb: 'modify', what: 'colour' }] }).ok, false);
});
test('then only in world sentences', () => {
  const t = { reach: { range: 1 }, kind: 'trees' };
  assert.equal(validateSentence({ ...oak, then: t }).ok, false);
  assert.equal(validateSentence({ ...oak, actor: 'world', reach: { in: ['board'] }, then: t }).ok, true);
});
test('every N at least 1', () => {
  assert.equal(validateSentence({ ...oak, when: { every: 0 } }).ok, false);
  assert.equal(validateSentence({ ...oak, when: { every: -1 } }).ok, false);
});
test('player end season has no step', () => {
  assert.equal(validateSentence({ actor: 'player', when: { on: 'choose' }, reach: { range: 0 }, do: [] }).ok, true);
  assert.equal(validateSentence({ ...oak, do: [] }).ok, false);
});
```

Expected-value reasoning: 23 = 5 verbs + 3 WHEN + 1 CONDITION + 4 REACH + 1 KIND + 1 FILTER + 1 SELECT + 3 change settings + 2 modify settings + 2 AMOUNT/TO (design section 4 Count). Empty DO is legal only for `player` (P3: law L1 does the work).

- [ ] **Step 2:** `node --test test/vocab.test.js` → FAIL (module not found).
- [ ] **Step 3:** Implement `WORDS`, `VALUES`, `validateSentence` in `src/vocab.js`. Collect every error (do not stop at first); each error string names the slot, e.g. `WHEN: unknown event "neighbor planted"`.
- [ ] **Step 4:** `node --test test/vocab.test.js` → PASS. `npm test` → 88 + new, 0 fail.
- [ ] **Step 5: Commit** `feat(forestbloom-sim): vocabulary registry and strict sentence validator`

### Task 3: Engine genome to sentence translator

**Files:** Modify `src/vocab.js`; Test `test/vocab.test.js`

**Interfaces:**
- Consumes: `validateSentence`, `PRESETS`, `REACTION_PRESETS`, `HAZEL` from `src/presets.js`, `breed(a, b, rng, cfg)` from `src/breed.js`, `makeRng(seed)` from `src/rng.js`, `CONFIG` from `src/config.js`.
- Produces: `ruleToSentence(rule): Sentence` and `genomeToSentences(genome): Sentence[]` (actor `tree`).

Mapping (engine stays as is):

| Engine rule | Sentence |
|---|---|
| `when.on: 'neighbor planted'` | `when.on: 'planted'` |
| `when.mature: M` | `condition: [{ of: 'self', counter: 'age', reaches: M }]`, `when.every` kept |
| `filter.tags` contains `deadwood` | `kind: 'snags'`, `deadwood` dropped from tags (filter removed if empty) |
| otherwise | `kind: 'trees'`; Alder rule with `to: 'soil'` → `kind: 'cells'` |
| `pick: N` with `create child` step | `select: { pick: N, by: 'oldest' }` |
| `pick: N` otherwise | `select: { pick: N, by: 'random' }` |
| `pick: 'all'` or absent | no `select` |
| `amount: { read: 'target age', times }` | `amount: { read: 'target.age', times }` |
| `amount: { read: 'seeds', times }` | `amount: { read: 'seeds', times }` |

- [ ] **Step 1: Write failing tests**

```js
test('all presets translate and validate', () => {
  for (const g of [...PRESETS, ...REACTION_PRESETS, HAZEL])
    for (const s of genomeToSentences(g)) assert.deepEqual(validateSentence(s).errors, [], g.name);
});
test('design section 5 spot checks', () => {
  const by = (n) => genomeToSentences(REACTION_PRESETS.find((g) => g.name === n))[0];
  assert.deepEqual(by('Aspen').when, { on: 'planted' });
  assert.equal(by('Rowan').kind, 'snags');
  assert.equal(by('Rowan').filter, undefined);
  assert.deepEqual(by('Linden').select, { pick: 1, by: 'oldest' });
  assert.ok(!by('Linden').do.some((d) => d.to === 'lifespan'));          // O2: cost lives in W7
  assert.deepEqual(by('Strangler Fig').select, { pick: 1, by: 'random' });
  assert.deepEqual(by('Yew').condition, [{ of: 'self', counter: 'age', reaches: 4 }]);
  assert.equal(by('Alder').kind, 'cells');
});
test('translator does not mutate input', () => {
  const g = structuredClone(REACTION_PRESETS);
  for (const x of g) genomeToSentences(x);
  assert.deepEqual(g, REACTION_PRESETS);
});
test('every bred child validates', () => {
  const rng = makeRng(7);
  const pool = REACTION_PRESETS;
  for (let i = 0; i < 2000; i++) {
    const a = pool[i % pool.length], b = pool[(i * 7 + 3) % pool.length];
    const c = breed(a, b, rng, { ...CONFIG, mutationChance: 1 });
    for (const s of genomeToSentences(c)) assert.deepEqual(validateSentence(s).errors, [], JSON.stringify(c.rules));
  }
});
```

Expected-value reasoning: `mutationChance: 1` forces a mutation in every child so the 2000 children walk every step of `MUTATION_LISTS` (pick 2/all, every 1 to 4, range 1 to 3, roots, all five triggers). Key `mutationChance` confirmed in `src/breed.js:75` and `src/config.js:4`.

- [ ] **Step 2:** Run → FAIL (`genomeToSentences` not exported).
- [ ] **Step 3:** Implement `ruleToSentence`, `genomeToSentences` per the mapping table; work on `structuredClone(rule)`.
- [ ] **Step 4:** `node --test test/vocab.test.js` PASS; `npm test` 0 fail. If a bred child fails validation, STOP and report the child (it is either a translator gap or a real word gap the owner must rule on; do not widen `VALUES` silently).
- [ ] **Step 5: Commit** `feat(forestbloom-sim): translate engine genomes to sentences`

### Task 4: World and player sentences as data

**Files:** Modify `src/vocab.js`; Test `test/vocab.test.js`

**Interfaces:**
- Produces: `WORLD_SENTENCES: Array<Sentence & { id: 'W1'..'W13', replaces: string }>`, `PLAYER_SENTENCES: Array<Sentence & { id: 'P1'|'P2'|'P3', name: 'plant'|'sacrifice'|'end season', replaces: string }>`, `LAWS: Array<{ id: 'L1'..'L12', text: string }>`. `replaces` names the engine function and file it describes (e.g. `ageAndBlight in src/season.js`). `validateSentence` ignores `id`, `name`, `replaces` (metadata keys).

Encoding notes (values from design section 5): config-named amounts are read values, e.g. W2 `reaches: { read: 'target.lifespan', times: 'lifeScale' }`, W3 `reaches: { read: 'target.lifespan', plus: -2 }, not: true`, W5 `amount: { read: 'cell.soil', times: 'soilBonus' }`, W11 `select: { pick: 'handSize', by: 'random' }`. W4 uses `then: { reach: { range: 1 }, kind: 'trees', filter: { tags: ['mine'] } }` (O1). W6 condition is two entries (self age reaches breedAge; self cooldown reaches 1 with `not`). W7 carries `add -1 to lifespan` plus metadata `onlyFrom: 'tree sentence'` (O2; no new counter or word for it). P1 reach `{ in: ['hand', 'store'] }`.

- [ ] **Step 1: Write failing tests**

```js
test('13 world, 3 player, 12 laws, all valid', () => {
  assert.deepEqual(WORLD_SENTENCES.map((s) => s.id), Array.from({ length: 13 }, (_, i) => `W${i + 1}`));
  assert.deepEqual(PLAYER_SENTENCES.map((s) => s.id), ['P1', 'P2', 'P3']);
  assert.equal(LAWS.length, 12);
  for (const s of [...WORLD_SENTENCES, ...PLAYER_SENTENCES]) assert.deepEqual(validateSentence(s).errors, [], s.id);
});
test('only W4 uses then', () => {
  assert.deepEqual(WORLD_SENTENCES.filter((s) => s.then).map((s) => s.id), ['W4']);
});
test('lifespan cost only in W7', () => {
  const all = [...WORLD_SENTENCES, ...PLAYER_SENTENCES, ...REACTION_PRESETS.flatMap(genomeToSentences)];
  const hits = all.filter((s) => s.do.some((d) => d.to === 'lifespan')).map((s) => s.id);
  assert.deepEqual(hits, ['W7']);
});
test('every sentence names the code it replaces', () => {
  for (const s of [...WORLD_SENTENCES, ...PLAYER_SENTENCES]) assert.match(s.replaces, /src\/\w+\.js/);
});
test('every word is used by at least one sentence', () => { /* map each WORDS id to a predicate over sentences; assert none unused */ });
```

The last test: write `usedBy(word, sentences)` in the test with one predicate per word id (e.g. FBW-21 `event` → some `reach.event`; FBW-23 → some step `op === 'create copy'`). Expected: 23 of 23 used. A word with no user is a dead word: STOP and report.

- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Add the data and laws (law text verbatim from design section 6). Allow metadata keys `id`, `name`, `replaces`, `onlyFrom` in the validator.
- [ ] **Step 4:** `npm test` → 0 fail; existing 88 unchanged. `git diff --stat -- test/fixtures src/ ':!src/vocab.js'` prints nothing.
- [ ] **Step 5: Commit** `feat(forestbloom-sim): world and player sentences and laws as data`

### Task 5: Explainer update

**Files:**
- Modify: `prototypes/forestbloom-explainer/page.html`, `src/main.ts`
- Create: `prototypes/forestbloom-explainer/src/scenes/words.tsx`
- Output: `docs/explorations/forest-bloom-word-game/ForestBloom-Word-Game-Explainer.html` (built)

**Interfaces:**
- Consumes: `WORDS`, `WORLD_SENTENCES`, `PLAYER_SENTENCES`, `LAWS`, `genomeToSentences`, `REACTION_PRESETS` imported by relative path `../../forestbloom-sim/src/vocab.js` (esbuild bundles it; one source of truth).
- Produces: `words.tsx` exports one Motion Canvas scene per animated word, keyed `every, on, reaches, range, roots, in, event, pick, activate, remove, createChild, createCopy, modifyTimer, modifyTags, read, to`; registered in `SCENES` as `word-<key>`; mounted from `<figure class="mc" data-scene="word-<key>" data-label="...">`.

- [ ] **Step 1:** In `page.html` add sections after `#rtrees`: `#shape` "Sentence shape" (slot strip, one example each for tree Oak, world W2, player P1); `#vocab` "The 23 words" (one card per word: word, slot colour, meaning, example sentence, status badge kept/widened/new; animated words host their figure, others static SVG); `#world` and `#player` sentence cards with actor icon; `#laws` as `<details>` closed by default. Update hero update note and the old "The 17 words" heading to say superseded by `#vocab`. Cards render from the imported data in `main.ts` (no hand-copied word text).
- [ ] **Step 2:** Write the 16 scenes with `kit.tsx` helpers (`Board`, `tree`, `snag`, `pop`, `leave`, `pulse`, `float`, `link`, `Caption`); each loops, under 8 s, verb colours from `theme.ts`, highlights keep the original colour with bright outline.
- [ ] **Step 3:** `node build.mjs` → prints `wrote ...ForestBloom-Word-Game-Explainer.html N KB`.
- [ ] **Step 4:** `node shot.mjs file:///D:/Projects/Research/docs/explorations/forest-bloom-word-game/ForestBloom-Word-Game-Explainer.html C:/Users/Hung/AppData/Local/Temp/fbx 3` → prints `no console errors`. Open 4 of the word screenshots and check: scene visible, labels readable, colours match verb map.
- [ ] **Step 5:** Count check in the built page: 23 word cards, 16 `data-scene="word-` figures, 13 world cards, 3 player cards.
- [ ] **Step 6: Commit** `feat(forest-bloom): explainer shows sentence shape, 23 words, world and player sentences`

### Task 6: Runtime checklist and records

- [ ] `npm test` in sim: record exact pass count (88 + new); 0 fail.
- [ ] `git diff 440aee9 --stat -- prototypes/forestbloom-sim/src prototypes/forestbloom-sim/test/fixtures` shows only `src/vocab.js`.
- [ ] Owner views explainer in browser: PENDING until owner says so.
- [ ] Update session note `memory/2026-12-17-forest-bloom-economy-vocabulary-session.md` (RESUME HERE: next gate = engine runs world sentences from data, design section 8 step 4), CLAUDE.md pointer, playbook lessons if any (record the decision per owner rule: core, playbook, design record, memory together).
- [ ] Commit `docs(forest-bloom): vocabulary grammar built, records updated`. No push, no merge.
