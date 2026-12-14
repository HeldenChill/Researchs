# Combolands Logical Space Pass 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task (project rule `skip-subagent-driven-development.md`: do not use subagent-driven-development). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A versioned, source-backed Logical Space decomposition of Combolands (playbook v3.9 steps 0 to 13 on paper), plus a separate decomposition of its sandbox-to-game layer, all in English. Gameplay only: no market or reception study (CL-2).

**Architecture:** Research documents under `docs/explorations/combolands-logical-space/`. Evidence flows one way: sources, then raw mechanics log, then P0 and basis, then gates and game layer, then ontology check. No simulation (Pass 2). No Forest_Bloom mapping (later, separate gate).

**Tech Stack:** Markdown with Mermaid; WebSearch (standard first, extended for wiki and patch facts) and the `web-fetch` agent for reading pages; Bash `grep` for verification checks.

**Spec:** `.cursor/plans/design/2026-12-14-combolands-logical-space.md` (Vietnamese; this plan is the English working copy of its decisions).

## Global Constraints

- Language: all new research documents and this plan in **English** (CL-1, owner 2026-12-14).
- Every mechanic and every number carries a source tag `[S-n]` resolving to the source register in `01-raw-mechanics.md`, plus access date. No source means the text says `unverified`.
- Source trust order: official patch notes and Steam store, then `combolands.wiki`, then press reviews, then Steam forum threads. Never cite xmodhub or any guide naming guilds Mercantile, Masonry or Scholar.
- Every mechanic is marked `not runtime-verified` (no build, no source code).
- Step 1 log uses no theory labels: no S, A, O, basis, I-type, psychology or Forest_Bloom terms.
- No P5, P6 or P7 gate may be marked passed. Their status is `PENDING`, with the reason and the pre-registered threshold and detector (L14).
- Paint, tag-matching rules, trigger limits and multipliers are operators or parameters, never basis axes (rule `no-case-study-bias-and-basis-orthogonality.md`).
- Mermaid labels contain none of `#`, `()`, `->`, `=>`, `==`, `<>`; state transitions use ` : ` with spaces.
- Scope: gameplay only (CL-2, owner 2026-12-14). Web sources are read only for gameplay facts. Reviews may be cited only for observed gameplay effects (for example difficulty after break-tools), never for scores, sales or positioning.
- IDs: `CM-n` raw mechanics, `S-n` sources, `CL-n` owner decisions, `CQ-n` open questions.
- No edits to playbook, core theory or Designer Guide; lesson proposals only.
- Work on branch `explore/combolands`; no commit unless the owner asks.

## Review Focus

1. Source claims that conflict (two-file sources versus wiki or patch notes, for example the 13,000 quota screenshot or "10 milestones"). Expected: logged in `02-source-discrepancies.md`, newest primary source wins, both values kept. Pinned in Task 2 Step 4.
2. Patch-changed numbers (unlock thresholds, Apiary adjacency in v1.0.7). Expected: the value is tagged with the patch version it reflects. Pinned in Task 2 Step 4.
3. Category mistakes: paint, tag or guild treated as a state variable. Expected: classified as operator, parameter or vocabulary, with a reason. Pinned in Task 4 Step 5.
4. Trigger order and activation cap ("infinite" loops). Expected: P4 states the order and the cap as an invariant, or records them as `CQ` when sources do not fix them. Pinned in Task 5 Step 2.
5. Game-layer elements with no player-visible effect claim. Expected: each element in `05-game-layer.md` names what it restricts under L15 and the review evidence for its effect, or says `no evidence`. Pinned in Task 6 Step 3.

---

### Task 0: Checkout and baseline

**Files:**
- Read: `.cursor/playbooks/playbook-decompose-game-to-logical-space.md` (sections 2, 3, 4), `docs/theory/Logical-Space-Base-Theory.md` (I1 to I7, L12 to L21), both files in `docs/explorations/combolands-logical-space/source/`

- [ ] **Step 1:** `git switch -c explore/combolands` from `main`. Expected: `git status --short` lists only the pre-existing sandworm changes and the untracked combolands folder and plan files.
- [ ] **Step 2:** Confirm the sources are intact. Run: `wc -c docs/explorations/combolands-logical-space/source/combolands-gameplay-detail.md` Expected: `29444`. Run: `wc -l docs/explorations/combolands-logical-space/source/combolands-gameplay-page.html` Expected: `673`.

### Task 1: Source register and gameplay fetch

**Files:**
- Create: `docs/explorations/combolands-logical-space/01-raw-mechanics.md` (section "Source register" only in this task)

**Interfaces:**
- Produces: source IDs `S-1` (detail doc), `S-2` (HTML page), `S-3` onward (web), each row: ID, title, URL or path, type, trust tier 1 to 4, access date.

- [ ] **Step 1:** Search and read the primary sources: Steam store page (app 4075620), Steam news and patch notes (v1.0 to latest), `combolands.wiki` pages for buildings, guilds, heirlooms, councillors, ranks, triggers. Use `web-fetch` for page reading.
- [ ] **Step 2:** Read one Steam forum thread on combo and activation limits, and the gameplay passages of the reviews linked in the `S-1` sources section (difficulty, loops, legibility only).
- [ ] **Step 3:** Write the register table. Verify: `grep -c '^| S-' 01-raw-mechanics.md` returns at least 10.

### Task 2: Raw mechanics log and discrepancy register (Step 1)

**Files:**
- Modify: `01-raw-mechanics.md` (add section "Raw mechanics log")
- Create: `02-source-discrepancies.md`

**Interfaces:**
- Produces: `CM-n` rows: ID, mechanic in plain words, numbers, source tags, `not runtime-verified`. Groups: run structure, turn, island and terrain, buildings (trigger, reach, effect), guilds, economy, shop items, councillors, meta progression, ranks and modes, presentation and feedback.

- [ ] **Step 1:** Log mechanics group by group. Buildings: at least two representative buildings per main guild plus Neutral loop pieces (Grove, Bank, Post Office), each with trigger, reach and effect.
- [ ] **Step 2:** Verify no theory labels: `grep -n -i -E 'basis|operator|state space|I6|forest|soma|langevin' 01-raw-mechanics.md` returns lines only inside the header note that states the rule.
- [ ] **Step 3:** Verify tagging: every `CM-` row contains `[S-`. Check: `grep '^| CM-' 01-raw-mechanics.md | grep -vc '\[S-'` returns `0`.
- [ ] **Step 4:** Write `02-source-discrepancies.md`: table ID, claim, value in S-1 or S-2, value in web source, patch version, verdict. Must include rows for milestone count, weeks per milestone, building count, heirloom count, the 8,116 and 13,000 screenshot figures, and any patch-changed value found.

### Task 3: P0 written backward (Step 0)

**Files:**
- Create: `00-p0-and-intent.md`

**Interfaces:**
- Consumes: `CM-n`, `S-n`.
- Produces: P0 items referenced by Task 5 (P3 completeness target): numbered required mechanics and experiences `R-n`; target interestingness types with thresholds; viability conditions `V-n`; player loop; hand action at the interesting moment; progression sketch.

- [ ] **Step 1:** State origin intent (Tiny Towns prototype, Terra Nil lineage) and current intent, from sources, labelled "inferred from sources, not Crux's stated design".
- [ ] **Step 2:** Declare interestingness types from the core catalog with evidence; expected primary I6 chain reaction. Each type gets a pre-registered measure and threshold, or `no detector yet`.
- [ ] **Step 3:** Separate viability conditions (L16) from interestingness, each with a check.
- [ ] **Step 4:** Player loop (Cook skill atom) and what the player sees at the payoff moment (L13).

### Task 4: Basis, state, action, operators, boundary (Steps 2 to 6)

**Files:**
- Create: `03-basis-state-action-operators.md`

**Interfaces:**
- Consumes: `CM-n`, `R-n`.
- Produces: tables `Vocabulary` (building types, tags, guilds), `State` (variables with type and range), `Derived` (never stored), `Action` (in-run actions and meta-actions), `Operators` (ordered list with Reads and Writes), `Boundary` (Omega: win, loss, caps). Each row cites `CM-n`.

- [ ] **Step 1:** Resolution rule (L4): building level, defined by trigger, reach and effect. Write why finer and coarser levels were rejected.
- [ ] **Step 2:** State table. Candidate variables: grid occupancy and building per cell, per-building counters and activation counts, population, gold, week, milestone, remaining bonus weeks, reroll and demolish stock, hand, inventory of heirlooms, councillor votes, paint marks.
- [ ] **Step 3:** Action table: place, discard hand for gold, reroll, demolish, buy, use item, manual trigger (Martial). Meta-actions: guild pair choice, rank choice.
- [ ] **Step 4:** Operator chain for one week with order, as a table plus a `sequenceDiagram`. Mark every order fact sources do not fix as `CQ-n`.
- [ ] **Step 5:** Category check table: paint, tag, multiplier, activation cap, guild, heirloom, councillor perk, each classified as vocabulary, parameter, operator or state, with reason.

### Task 5: Gates (Steps 7 to 12)

**Files:**
- Create: `04-gates.md`

**Interfaces:**
- Consumes: tables from Task 4, `R-n` and `V-n` from Task 3.

- [ ] **Step 1:** P2 independence: list each state variable and whether it is derivable from others; derivable ones move to Derived.
- [ ] **Step 2:** P3 completeness: matrix `R-n` against operators; every `R-n` covered or listed as gap. P4 operator algebra: trigger order, commutation of multipliers (additive stacking claim), activation cap as loop-termination invariant.
- [ ] **Step 3:** P5, P6, P7: each with pre-registered measure, threshold, detector and the Pass 2 or playtest that would run it. Status `PENDING`. Verify: `grep -c 'PENDING' 04-gates.md` returns at least 3, and `grep -n -i 'passed' 04-gates.md` shows no P5 to P7 line.

### Task 6: Sandbox-to-game layer

**Files:**
- Create: `05-game-layer.md`

- [ ] **Step 1:** Separate the core sandbox (place plus cascade) from game-layer elements: quota per milestone, one placement per week, hand of 3, guild pair pool, scarce cells, bonus weeks, shop, heirlooms, paint, councillor requests, ranks, hazards, guild XP and unlocks.
- [ ] **Step 2:** Per element: what it restricts under L15 (vocabulary, initial state, actions, goal), which state or action it touches (Task 4 IDs), intended experience.
- [ ] **Step 3:** Evidence column from gameplay sources: effect observed or criticised (for example "too easy late" against which elements), or `no evidence`. Verify: every element row has a non-empty evidence cell.
- [ ] **Step 4:** Diagram: `flowchart` of core loop wrapped by run loop and meta loop.

### Task 7: Ontology check, lessons, hub and memory (Step 13)

**Files:**
- Create: `07-ontology-check-and-lessons.md`
- Modify: `docs/explorations/combolands-logical-space/README.md` (rewrite in full as hub)
- Create: `memory/2026-12-14-combolands-logical-space-session.md`
- Modify: `CLAUDE.md` (one line at top of Project-Internal Memory list)

- [ ] **Step 1:** Run the 9 ontology traps from playbook Step 13 against Task 4 tables; each trap: pass, fail with fix, or not applicable with reason.
- [ ] **Step 2:** Design hazards found (for example difficulty collapse after break-tools) and lesson proposals for the playbook, marked "proposal, not applied".
- [ ] **Step 3:** Hub README: status, file table with status per file, decisions table (`CL-1`), open questions (`CQ-n`), Pass 2 and Forest_Bloom next gates.
- [ ] **Step 4:** Mermaid lint over the folder. Run: `grep -n -E '"[^"]*(#|\(|\)|->|=>|==)[^"]*"' docs/explorations/combolands-logical-space/*.md` Expected: no output inside mermaid blocks (inspect any hit).
- [ ] **Step 5:** Session memory file and CLAUDE.md index line.

### Task 8: Runtime checklist (cannot be ticked by text checks)

- [ ] Owner reads `00` and `05` and confirms the P0 written backward and the game-layer split match their understanding of the game. Until then: `PENDING owner review`.
- [ ] Owner decides on Pass 2 (simulation) and the Forest_Bloom mapping step.
