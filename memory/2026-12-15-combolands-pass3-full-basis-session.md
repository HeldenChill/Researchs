# Session 2026-12-15 (latest): sim review and fixes, 50-seed sweep, Pass 3 full-basis design and plan

Continues [2026-12-15-combolands-pass2-simulator-session.md](2026-12-15-combolands-pass2-simulator-session.md). Branch `explore/combolands-primitives`. **Nothing committed.** Note: all Pass 2 files appear **staged** (`A`) in git, including `prototypes/combolands-sim/out-sweep-50.stdout.txt`, which should not be committed. Claude did not stage them; ask the owner before any commit.

## 1. Code review of the simulator, and fixes (tests 83 → 88, all pass)
- **Root cause of the "too slow" sweep:** zero-score runs did not count toward the cap (`week.js` `raw > 0 || countsWhenZero`). Two Depots more than 5 apart still moved a Resource back and forth forever (Depot creates the copy next to itself, which lands inside the other Depot's range 5); Workshop reacted with gold. 99,950 runs in seed 2, dense, greedy, week 64. Every greedy look-ahead copy of a bad move repeated it (about 28 s each).
- **CL-7 (owner pick 1):** every run that is not refused counts toward the cap. 3 old tests updated to the new rule (cap test title records the pick); `countsWhenZero` accepted but has no effect.
- Other fixes, each with a failing test first: `modify` bumps `s.rev` (stale passive target cache); log `targets` sums over rules; later effects in a rule skip pieces removed earlier (only Nitrary has an effect after remove, it uses `per: 'removed'`, unchanged); `createPiece` on an occupied layer removes the old piece with an event; `run.js` workers that exit without a message reject and terminate the rest (was a silent hang); `main().catch`.
- Dropped on purpose: a lower run guard for look-ahead copies. With CL-7 weeks are bounded, and 200 pieces × cap 10 can legitimately reach 2000 runs.
- Progress for long runs: workers post one line per finished seed; `out/<dir>/progress.log` gets timestamped lines (**UTC**, 7 h behind owner's clock). Bug found while adding it: `.map(runGroup)` passed the array index as the callback; fixed with `.map((t) => runGroup(t))`.
- Open questions from the review (no code change): an activated `every` rule does not reset its wait; `enchant` stays 1 forever (dead stub); enclosure flood treats a diagonal gap as open.

## 2. 50-seed sweep result (27 min, 1632 s, 10 workers on 12 logical cores)
Report: `prototypes/combolands-sim/out/sweep-50/report.md` (git-ignored `out/`). Greedy groups:
- chainShare PASS (0.86 to 0.90). activateShare FAIL (0.135 to 0.236). I6 FAIL (ratio about 1.2: best move 22 runs, random 18). Branching FAIL (0.24 to 0.33). Cap saturation PASS (0). Guard PASS (0 in all 16 groups). Depth in chains: "not supported: mostly signal reactions". Random-grown layouts: chain share 0 to 0.12.
- Switches CQ-7 and CQ-8 change little. 50 seeds, below registered 200. Words still not closed: Slums only.
- **Owner reaction:** signal over activation "is normal". I6 is biased: "best" is the score-best move, not the most-runs move, and may not be best enough → **CL-11: set aside depth, I6 and sweeps** until researched.

## 3. Owner re-stated the purpose
The simulator's main purpose was question 1 (can the primitives cover the logic space). The owner lost track when the session drifted into question 2 (depth). Owner intent now: **find all basis (primitives) that build all of Combolands, including things that change buildings; if the count is too big, break primitives into parts, find repeats, choose new primitives to reduce the basis.**

## 4. Pass 3 decisions
| ID | Decision |
|---|---|
| CL-8 | Scope: all Combolands: 132 buildings, 15 councillors, paints, perks, heirlooms, potions |
| CL-9 | Covered = words + `validateRow` passes + no `custom` + no unknown kind; one program-run sample test per new word (pick C) |
| CL-10 | Approach 1: data rows in sim format, guild by guild; word approvals one batch per guild (Claude's call) |
| CL-11 | Depth, I6, sweeps set aside |
Claude's calls in the design (owner approved the design): councillors count as "things that change buildings"; order Arcane+Rogues → Agricultural+Maritime → Civic+Commercial → Martial+Frontier → councillors → modifiers; missing source → "no source" list, no guessing; no fixed "too many" number.

## 5. Sources found (web-fetch agent, deilru.com)
- https://deilru.com/combolands-buildings-guide/ : all 132 buildings. Agricultural 16, Civic 17 (Temple Wing NW/NE/SW/SE = 4), Commercial 17, Maritime 16, Industrial 15, Martial 15, Frontier 15, Neutral 12, Arcane 5 (Wizard's Tower, Nomad's Wagon, Faerie Ring, Portal, Enclave), Rogues 4 (Bandit Camp, Pirate Ship, Treasure Chest, Hideout).
- https://deilru.com/combolands-council-guide/ : 15 councillors and votes.
- https://deilru.com/combolands-triggers-guide/ , https://deilru.com/combolands-guilds-guide/ , https://deilru.com/combolands-guide-guide/ .
- **No deilru source** for paints, perks, heirlooms, potions. Search Steam guides, wiki, patch notes.

## 6. Files
- Design (approved): `.cursor/plans/design/2026-12-15-combolands-full-basis.md`
- Plan (written, **not yet reviewed by owner, execution method not chosen**): `.cursor/plans/implement/2026-12-15-combolands-full-basis.md`. Tasks 0 baseline, 1 `cover.js` + `fullRows` (allRows stays 27), 2 save sources, 3 word registry with sample check, 4 batch procedure with OWNER GATE, 5 to 8 guild batches, 9 councillors and modifiers, 10 cover result and owner gate for reduce phase.
- README decision table: CL-7 to CL-11 added.

## 7. Next session
1. Ask owner: does the plan capture it, and execution: Claude inline (recommended) or Gemini handoff (then write a brief file).
2. Run Task 0 (expect 88 pass), then Task 1.
3. Still open from Pass 2 (lower priority now): 09-pass2 results doc, CM-73 to CM-76 into 01, CQ-11 into 03, 04 branching bound note, discussion-board entries for CL-6 to CL-11. Pass 3 will create `09-full-basis-cover.md`; rename the Pass 2 results doc to `10-...` if written later, to avoid a clash.

## Lessons (also playbook v3.13 section 4)
Review the code before re-running a slow sweep; a limit that counts only scoring runs is not a limit; diagnose with one replayed unit and per-kind run counts; give progress per small unit to a file; when the owner loses track, restate the two questions and which one is answered; a test of "best vs random" is only as good as the definition of best; check ID numbers against the decision table before using them.
