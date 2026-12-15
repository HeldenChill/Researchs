# Combolands Pass 3: full basis cover, implementation plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task by task (this project bans subagent-driven-development). Steps use checkbox (`- [ ]`) syntax.
>
> **Executor rules:** implement tasks in order. Never skip an "expect FAIL" step. **Never change an expected value to make a test pass.** If a "replace this exact text" anchor is not found, STOP and report. Tick a box only when you observed the result; otherwise write PENDING with the reason. Steps marked **OWNER GATE** stop the work until the owner answers in chat.

**Goal:** Write every Combolands building, councillor and building-changing item as a data row in the CL-5 words, grow the words only where an item forces it, and check every new word with one program run.

**Architecture:** New guild row files sit next to `industrial.js` and `neutral.js` in `prototypes/combolands-sim/src/rows/` and are collected in a new `fullRows` export, kept apart from the Pass 2 slice `allRows`. A new `src/cover.js` builds a coverage report from `validateRow` plus two new checks (unknown kinds, custom handlers). The word registry and coverage table live in a new doc `09-full-basis-cover.md`.

**Tech Stack:** Node 24, ES modules, `node --test`, no dependencies.

**Spec:** [.cursor/plans/design/2026-12-15-combolands-full-basis.md](../design/2026-12-15-combolands-full-basis.md)

## Global Constraints

- `allRows` in `src/rows/index.js` stays exactly the 27 slice rows. Pass 2 agents, sweep and tests read it. New rows go only into `fullRows`.
- A row is **covered** when `validateRow(row)` returns `[]`, it uses no `custom` word, and every kind it names is defined (CL-9).
- A new word, reach, when-kind, filter key or row key enters `words.js` only after the owner approves it at an OWNER GATE (CL-9, spec section 7).
- Every approved new word gets exactly one sample test built from a real row that forced it (CL-9, spec section 8).
- No guessed effects. An item without readable source text goes on the "no source" list in 09 with the URLs searched.
- Source files are verbatim excerpts with a header line: site name, URL, download date. Same format as `source/buildings-guide-industrial-neutral.txt`.
- Row `note` paraphrases the source; rules must match the note.
- Out of scope: depth, I6, sweeps, shop prices, quota, win and loss (CL-11, spec section 2).
- Full test suite stays green after every task: `cd prototypes/combolands-sim && node --test`.
- Commit only on branch `explore/combolands-primitives`, only when the owner asks (memory rule); commit steps below are prepared commands, run on owner go.

## Review Focus

1. A row names a kind that has no row (Crops, Manure, Fish, gems): the report must list it as "unknown kind", not crash. Pinned in Task 1 test `cover: lists unknown kinds without throwing`.
2. Two rows with the same name across guilds (source typos, Temple Wing NW/NE/SW/SE): the report must flag duplicates. Pinned in Task 1 test `cover: flags duplicate names`.
3. A row passes the validator only because it hides logic in `custom`: the report must count it as not covered. Pinned in Task 1 test `cover: custom word counts as not covered`.
4. Adding guild rows changes the Pass 2 hand or the sweep: `allRows` length must stay 27. Pinned in Task 1 test `fullRows keeps allRows as the 27-row slice`.
5. A new word is added to the validator but never run: every approved word needs a sample test. Pinned in Task 3 step "registry check" (test `every registry word has a sample test`).

---

## File map

| File | Change |
|---|---|
| `prototypes/combolands-sim/src/cover.js` | Create: coverage report |
| `prototypes/combolands-sim/src/registry.js` | Create: word registry data (word, forcing item, approval ID, sample test name) |
| `prototypes/combolands-sim/src/rows/index.js` | Modify: add `fullRows` export |
| `prototypes/combolands-sim/src/rows/<guild>.js` | Create one per guild: `arcane.js`, `rogues.js`, `agricultural.js`, `civic.js`, `commercial.js`, `maritime.js`, `martial.js`, `frontier.js`, `council.js`, `modifiers.js` |
| `prototypes/combolands-sim/src/words.js`, `src/week.js` | Modify only after an OWNER GATE: new words |
| `prototypes/combolands-sim/test/cover.test.js` | Create |
| `prototypes/combolands-sim/test/registry.test.js` | Create |
| `prototypes/combolands-sim/test/samples/<word>.test.js` | Create one per approved word |
| `docs/explorations/combolands-logical-space/source/*.txt` | Create: source copies |
| `docs/explorations/combolands-logical-space/09-full-basis-cover.md` | Create: registry, coverage table, no-source list |
| `docs/explorations/combolands-logical-space/Combolands-Logical-Space-Overview.html` | Modify: discussion board entries per batch |

```mermaid
flowchart TD
    Src[source txt files] --> Rows[rows per guild]
    Rows --> Full[fullRows in index]
    Full --> Cover[cover.js report]
    Words[words.js validateRow] --> Cover
    Reg[registry.js] --> Cover
    Cover --> Doc[09 full basis cover doc]
    Reg --> Samples[sample tests per word]
```

---

### Task 0: Baseline

**Files:** none changed.

- [ ] **Step 1:** `git branch --show-current` prints `explore/combolands-primitives`.
- [ ] **Step 2:** `cd prototypes/combolands-sim && node --test` prints `pass 88` and `fail 0`.
- [ ] **Step 3:** `git status --short` and record it in the task report. Note: at plan time all Pass 2 files are staged (`A`), including `out-sweep-50.stdout.txt`, which should not be committed; ask the owner before any commit.

### Task 1: Coverage report and `fullRows`

**Files:**
- Create: `src/cover.js`, `test/cover.test.js`
- Modify: `src/rows/index.js`

**Interfaces:**
- Consumes: `validateRow(row): string[]`, `NATURE_ROWS` from `src/words.js`.
- Produces:
  - `export const fullRows: Row[]` in `src/rows/index.js` = `[...allRows, ...<guild rows as added>]`. Task 1 sets it to `[...allRows]`.
  - `export function coverageReport(rows: Row[]): { rows: RowReport[], unknownKinds: string[], duplicates: string[], covered: number, total: number }` in `src/cover.js`.
  - `RowReport = { name: string, guild: string | null, errors: string[], usesCustom: boolean, unknownKinds: string[], covered: boolean }`.
  - `export function renderCoverage(report): string`: markdown table, columns `Guild | Building | Covered | Problems`.

- [ ] **Step 1: Write failing tests** in `test/cover.test.js`:

```js
test('fullRows keeps allRows as the 27-row slice', () => {
  assert.equal(allRows.length, 27);
  assert.ok(fullRows.length >= 27);
  for (const r of allRows) assert.ok(fullRows.includes(r));
});
test('cover: valid row is covered', () => {
  const r = coverageReport([{ name: 'A', guild: 'G', tags: [], tier: 'standard', rules: [] }]);
  assert.equal(r.covered, 1); assert.equal(r.rows[0].covered, true);
});
test('cover: lists unknown kinds without throwing', () => {
  const row = { name: 'A', guild: 'G', tags: [], tier: 'standard', rules: [{ when: { kind: 'placed' }, select: { reach: 'adjacent', filter: { kind: 'Crops' } }, do: [{ word: 'change', op: 'create', kind: 'Manure' }] }] };
  const r = coverageReport([row]);
  assert.deepEqual(r.rows[0].unknownKinds, ['Crops', 'Manure']);
  assert.equal(r.rows[0].covered, false);
  assert.deepEqual(r.unknownKinds, ['Crops', 'Manure']);
});
test('cover: flags duplicate names', () => {
  const a = { name: 'A', guild: 'G', tags: [], tier: 'standard', rules: [] };
  assert.deepEqual(coverageReport([a, { ...a, guild: 'H' }]).duplicates, ['A']);
});
test('cover: custom word counts as not covered', () => {
  const row = { name: 'A', guild: 'G', tags: [], tier: 'standard', rules: [{ when: { kind: 'placed' }, do: [{ word: 'custom', name: 'x' }] }] };
  const r = coverageReport([row]);
  assert.equal(r.rows[0].usesCustom, true); assert.equal(r.rows[0].covered, false);
});
test('cover: the 27 slice rows give 26 covered, Slums not', () => {
  const r = coverageReport(allRows);
  assert.equal(r.total, 27); assert.equal(r.covered, 26);
  assert.equal(r.rows.find((x) => x.name === 'Slums').covered, false);
});
```

Expected-value reasoning: the last test restates the Pass 2 result (26 of 27 from words, Slums custom). If it fails with another count, an unknown-kind check is too strict: report the kinds, do not change 26.

- [ ] **Step 2:** `node --test test/cover.test.js` FAILS (module `src/cover.js` not found).
- [ ] **Step 3:** Implement. A kind is known if it is a name in `rows` or in `NATURE_ROWS`. Collect kinds from every `filter.kind` (string or array) in `select`, `do[].select`, `when.filter`, `needs[].adjacent.filter`, and from `do[].kind` when it is not `'event'`. Sort `unknownKinds` alphabetically.
- [ ] **Step 4:** `node --test` prints `fail 0`.
- [ ] **Step 5 (on owner go):** `git add src/cover.js test/cover.test.js src/rows/index.js && git commit -m "feat(combolands-sim): coverage report and fullRows"`

### Task 2: Save sources

**Files:** Create in `docs/explorations/combolands-logical-space/source/`:
`buildings-guide-all-guilds.txt` (from https://deilru.com/combolands-buildings-guide/), `council-guide.txt` (from https://deilru.com/combolands-council-guide/), `triggers-guide.txt` (from https://deilru.com/combolands-triggers-guide/).

- [ ] **Step 1:** Fetch each page. Keep tables verbatim, one cell per line as in the existing Industrial file. Header line format copied from the existing file.
- [ ] **Step 2:** Count check: the buildings file has guild sections with these counts: Agricultural 16, Civic 17 (Temple Wing NW, NE, SW, SE as 4), Commercial 17, Maritime 16, Industrial 15, Martial 15, Frontier 15, Neutral 12, Arcane 5, Rogues 4; total 132. Council file has 15 councillors. Any mismatch: record it in `02-source-discrepancies.md`, do not edit the source text.
- [ ] **Step 3:** Diff the Industrial and Neutral sections of the new file against `buildings-guide-industrial-neutral.txt`. Differences go into 02 as "page changed since 2026-12-15" with both texts.
- [ ] **Step 4:** Search for paints, perks, heirlooms, potions sources: Steam community guides, a Combolands wiki, the developer's patch notes. Save each source found as its own file. Record every URL searched, found or not, for the no-source list in Task 9.
- [ ] **Step 5:** Create `09-full-basis-cover.md` with sections: `1. Word registry`, `2. Coverage`, `3. No source`, `4. Batch log`. Put the source list from Step 4 into section 3.

### Task 3: Word registry with sample check

**Files:** Create `src/registry.js`, `test/registry.test.js`.

**Interfaces:**
- Produces: `export const WORD_REGISTRY: Array<{ word: string, kind: 'word' | 'reach' | 'when' | 'filter' | 'rowKey' | 'parameter', forcedBy: string, approval: string, sample: string | null }>`. CL-5 entries have `forcedBy: 'CL-5'`, `approval: 'CL-5'`, `sample: null`. Each new entry has `approval: 'CL-<n>'` and `sample: '<test file name>'`.

- [ ] **Step 1: Failing test** `every registry word has a sample test`: for each entry whose `approval` is not `'CL-5'`, `fs.existsSync('test/samples/' + entry.sample)` is true. Also `registry lists every CL-5 do word`: the `word` entries include `add`, `boost`, `change`, `activate`, `modify`.
- [ ] **Step 2:** FAILS (no module).
- [ ] **Step 3:** Fill `WORD_REGISTRY` with the CL-5 words from `08-primitives-and-interaction-depth.md` section 1 (Do words, reaches from `REACHES`, when-kinds from `WHEN_KINDS`).
- [ ] **Step 4:** `node --test` prints `fail 0`.
- [ ] **Step 5:** Copy the registry as a table into 09 section 1.

### Task 4: Guild batch (procedure, used by Tasks 5 to 8)

Each batch runs these steps for one guild or a group of guilds.

**Files:** Create `src/rows/<guild>.js` exporting `<guild>Rows`; modify `src/rows/index.js` (`fullRows`); add `test/<guild>.test.js`.

- [ ] **Step 1:** Write every building of the batch as a row, with `guild` set and `note` paraphrasing the source line. Use the same helper style as `industrial.js` (`row`, `add`, `every`).
- [ ] **Step 2:** Run `node -e "import('./src/cover.js').then(async (c) => { const { fullRows } = await import('./src/rows/index.js'); console.log(c.renderCoverage(c.coverageReport(fullRows))) })"`. Record each failing row.
- [ ] **Step 3:** For each failing row, classify: (a) the row is written wrong; fix it. (b) a kind is missing (Crops, Fish); add a nature-style row to `NATURE_ROWS` only if the source names it as a thing on the map, and list it in 09. (c) the words cannot express it; write a proposal in 09 section 4: forcing building, the source line, proposed word or parameter, one alternative, and which 08 tests (inexpressible, not composed, visible) it passes.
- [ ] **Step 4: OWNER GATE.** Post the batch proposals on the HTML discussion board with IDs (`CL-<n>` candidates) and ask the owner in chat. Rows of kind (c) stay out of `fullRows` until approval.
- [ ] **Step 5:** For each approved word: add it to `words.js` validator lists and to the interpreter in `week.js` or `words.js`; add a `WORD_REGISTRY` entry; write `test/samples/<word>.test.js` using the forcing row on a `fromAscii` board, with one assertion taken from the source text and an "Expected-value reasoning" comment. Run it and see it FAIL before the interpreter change, PASS after.
- [ ] **Step 6:** Add the held rows to `fullRows`. Per-guild test `test/<guild>.test.js`: `every <guild> row is covered` asserts `coverageReport(<guild>Rows).rows.every((r) => r.covered)` and `<guild> has <N> rows` with N from the Task 2 count.
- [ ] **Step 7:** `node --test` prints `fail 0`. Update 09 section 2 with `renderCoverage` output and the batch log.
- [ ] **Step 8 (on owner go):** commit `feat(combolands-sim): <guild> rows`.

### Task 5: Batch 1, Arcane (5) and Rogues (4)

Run Task 4 with `arcane.js` and `rogues.js`. Expected counts: Arcane 5, Rogues 4.

### Task 6: Batch 2, Agricultural (16) and Maritime (16)

Run Task 4. These guilds bring map kinds (Crops, Fish); the Well's inert note in `neutral.js` becomes live if Crops is added, so rerun `test/neutral.test.js` and report any change.

### Task 7: Batch 3, Civic (17) and Commercial (17)

Run Task 4. Temple Wing NW, NE, SW, SE are 4 separate rows.

### Task 8: Batch 4, Martial (15) and Frontier (15)

Run Task 4. After this batch: `coverageReport(fullRows).total` equals 132 and `duplicates` is `[]`; add that as test `all 132 buildings present` in `test/cover.test.js`.

### Task 9: Councillors and modifiers

**Files:** Create `src/rows/council.js`, `src/rows/modifiers.js`, `test/council.test.js`, `test/modifiers.test.js`.

- [ ] **Step 1:** Write the 15 councillors and their votes as rows with `guild: 'Council'`. A vote that changes a rule (a building's tags, range, cap, value) targets a row or piece; if no existing reach can name "a rule" or "a row", that is a category (c) proposal.
- [ ] **Step 2:** Write paints, perks, heirlooms, potions from the Task 2 sources, `guild: 'Modifier'`, field `note` naming the source file. Items without text go on 09 section 3 with the URLs searched.
- [ ] **Step 3:** Run Task 4 Steps 2 to 7 for these rows (same gate, same sample rule).

### Task 10: Cover result

- [ ] **Step 1:** 09 gets a summary at the top: total items found, covered, not covered, no source; words before (CL-5) and after; each new word with its forcing item.
- [ ] **Step 2: OWNER GATE.** The owner decides if the word count is "too many" and whether to start the reduce phase. The reduce phase gets its own plan.
- [ ] **Step 3:** Update the session memory file and the CLAUDE.md memory line; record decisions CL-n in 08, playbook and design record (memory rule "Logical Space decision recording").

## Runtime checklist (tests cannot tick these)

- [ ] Open the HTML overview in a browser; each batch's board entries are visible with their IDs.
- [ ] 09 coverage table matches `renderCoverage(coverageReport(fullRows))` output run fresh.
- [ ] Spot-check 5 random rows against their source lines by hand; record the 5 names.
