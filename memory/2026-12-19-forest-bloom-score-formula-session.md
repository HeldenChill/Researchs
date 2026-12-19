# Forest_Bloom — soil language scope and chain score formula, 2026-12-19 · Playbook v3.33

## RESUME HERE: end of session 2026-12-19 (Playbook v3.34)

**State.** Shape D is built, tested and simulated. The owner said "new calculate method is good". Branch `feat/combo-lab-shape-d` has 13 commits. It is **not merged and not pushed**. Ask the owner before merging into main. Gates: sim `npm test` 129/129, lab `npm run lab:check` ok.

**SF-15 · Strategic cultivation (B), approved 2026-12-19.** Players deliberately choose trees now to prepare land for future generations. Keep the amount of information players need to compare cells in view. Property counts, display, regional grouping and tuning remain open.

**Later update** — [Soil Language v1 approved](2026-12-19-forest-bloom-soil-language-v1.md). Shape D reached main at cc107db. The branch status below is historical.

### Built this session

| Piece | Where | What |
|---|---|---|
| Plan | `.cursor/plans/implement/2026-12-19-combo-lab-shape-d.md` | 4 tasks; ledger `.superpowers/sdd/2026-12-19-combo-lab-shape-d/progress.md` (git-ignored) |
| Fire once | `src/waves.js` `once(state)` | `cfg.fireOnce` or `scoring: 'd'`. A tree fires at most once per run. A timer tree counts as its one fire (`answered` gets its id). |
| Scoring modes | `src/waves.js` `scoreRun`, `cfg.scoring` | `today` (default; every old test unchanged), `cs1` (one planting = one reaction, other roots each their own, all base x (1 + all boosts)), `d` (last wave first, value = (base + absorbed) x own x m, split equally between m wakers; roots score). Each fire logs `base`, `own`, `wakers`. Events carry `by` (the emitting fire). `stats.rootBy`, `stats.maxRun`. |
| Aspen hearing | `src/waves.js` `hears` | **Owner rule:** a `roots` reach hears a planting only beside its own tree (dist 1), but still wakes its whole network. Applies to bred `roots` trees too. |
| Scorer bot | `src/bots.js` `scorer` | Tries every hand card on `candidates(state, 6)` cells on a clone, keeps the best immediate gain under `cfg.scoring`. Ties go to the most neighbours. Pays seeds only when the planting scores. No season lookahead. |
| Lab | `prototypes/forestbloom-explainer/src/lab/` | `scored.ts` `scoreD` (pure). `engine.ts`: `newBoard(seed, once = true)`, wakers per fire, `Fire.m/mult/value/absorbed`, `Script.d`. `main.ts`: two phases, **each wave plays all at once** both out and back; `×mult` badge stays on each reached tree (`View.tags`), and turns into its value on the way back. Summary: D, CS-1, today. `juice.ts`: 7 give-back styles (slingshot default, orbs, comet, vine, swirl, ripple, hop), picker `#juice` saved in localStorage, **Replay move** button. `check.ts`: old pins on `once = false` boards; the engine's `cs1`/`d` must equal the lab's numbers. |
| Reports | `experiments/combo-scoring/report-d.md`, `report-scoring.md`, `scoring-results/` | See results below. `report-d.mjs` needs `srcd` (git-ignored copy: src + engine.patch + waker log). `report-scoring.mjs` uses `src` directly. |

### Owner decisions this session (after SF-1 to SF-9)

| Id | Decision |
|---|---|
| SF-10 | SF-6 is applied in the **engine** (fire once), not as a lab-only score rule. The owner's answer was "follow D method score". |
| SF-11 | The lab plays D as the main animation. CS-1 and today appear only as numbers in the summary. |
| SF-12 | Waves are the visual unit: going out, a whole wave fires together; coming back, a whole wave gives back together. |
| SF-13 | Aspen (`roots`) triggers only on a planting beside itself, and still wakes its whole network. |
| SF-14 | The owner judged D "good", then asked for engine scoring, a score-chasing bot and a rerun with all trees. Done. Juice style: not chosen yet. |

### Results

- **Example board** (Willow at 0,5, fire once): D 800, CS-1 1,105, today 340.
- **`report-scoring.md`** (450 games: 5 bots x 10 seeds x life x1/x2/x3 x 3 scorings, all 11 trees, Yew range 2 cross):
  - The D median is 0.7 to 1.9 times today. CS-1 goes up to 5.3 times (x3 farmer 838K).
  - The x3 scorer under D is the only case where D beats both other scorings: median 82K, best game 1.71M. In one game a single run gave 69% of the game's Vitality.
  - Planted share: CS-1 up to 81%, D 6 to 46%.
  - Under D, Yew is the top source of value (27 to 57%). Aspen's share falls by about half against CS-1, but Aspen is still the hub of the single biggest combos.
  - Hybrids give 21 to 48% for the network and saver bots.
  - The longest run is 4 to 6 waves (5 to 11 under T6), caused by fire once.
  - Scorer is short-sighted: farmer beats it at x2 and x3.
- **`report-d.md`** (rule-of-thumb bots, same games): m > 1 in at most 2.5% of fires, max m 4.

### Open questions for the owner

1. Cap the x3 spike (one run = 69% of a game), or is it the payoff for deep builds?
2. Yew's lone timer fires are the top value source under D. Intended, or should they count less than combos?
3. Which juice style to keep, so the others can be removed?
4. Merge `feat/combo-lab-shape-d` into main?

Not done: the browser check of the lab was never possible, because the Chrome extension was not connected. The owner played the page and reported 3 issues, all fixed (no multiplier badge, waves not visible, give-back in sequence). The reach search (`reach-search.mjs`, legal games and hand-built boards) was **not** re-run with D. Offer it if a stress test of deliberate builds is needed.

Known limits: one `answered` set covers the whole season run, so a tree woken in one timer reaction cannot fire in a later one. CS-1 in the engine groups reactions by the first waker's root, which differs slightly from `report-d.mjs`'s grouping by path start (x1 farmer 23K against 26K).

**Start of session (superseded by the next section).** Owner chose to test **shape D, "score flows back"** in the real Combo Lab. Use the **old scalar soil, unchanged** ("strict it"). Work on the soil language resumes after D has been tested. Nothing is implemented in the lab or simulator yet. The tracker page is the shared discussion board. Owner and Claude plan together, then Claude implements.

Live board: [soil-tracker.html](../docs/explorations/forest-bloom-word-game/soil-tracker.html). It holds topic 1 (cell properties), topic 2 (multiplier formula), a formula lab with five shapes, a growth chart and the decision log. Untracked, not committed.

## Next step at session start (done: see RESUME HERE)

Build shape D into the [Combo Lab](../docs/explorations/forest-bloom-word-game/ForestBloom-Combo-Lab.html). Source is `prototypes/forestbloom-explainer/src/lab/main.ts` plus `lab.html`. Build with `npm run lab` and check with `npm run lab:check`, both in `prototypes/forestbloom-explainer`. The lab bundles the simulator engine. It currently scores with pooled CS-1 ("One rule for every reaction").

- Keep the soil term exactly as it is: each tree's multiplier = 1 + boosts (Birch +0.5) + 0.25 × soil (`src/rules.js`, `multiplier`). No soil properties, deposit, transfer or convert yet.
- Apply D to each reaction: one planting = one reaction, and each season-end timer cause is its own reaction (same split as `reach-lib.mjs` `reactionsOf`).
- Show the two phases. Going out: each tree a wave reaches shows its multiplier, with no score yet. Coming back: the last wave scores first, and each tree absorbs what it woke.
- Open for the next session: the engine today follows T6 (`waves.js` `listenersOf`, key = tree | event | source | affected). A tree is therefore woken once per (waker, woken) pair and fires again, including ping-pong back to the tree that woke it. Owner rule SF-4 (fires once, × m) needs either an engine switch or a lab-side rule. Decide which before writing the plan, and check with the owner.
- Measure for the owner: D against today's CS-1 on the same boards, and whether D's growth feels too explosive (D compounds; 10 deep at ×2 is about ×1,000).

## Owner decisions this session, SF-1 to SF-9

| Id | Decision |
|---|---|
| SF-1 | Scope: complete the **approved soil language** (decisions 12–25) first. Not a broader cell system. |
| SF-2 | **Words first.** Set aside the current tree rosters. A basis tree appears only as an example sentence when a report needs numbers. |
| SF-3 | **Moisture role A:** moisture never scores. It only enables convert (organic matter becomes nutrients). Whether convert uses up moisture is still open; Claude proposes no. |
| SF-4 | Topics "cell properties" and "multiplier formula" are discussed together. Settle the formula shape first; +Mult versus ×Mult comes after. |
| SF-5 | **Waves (T5) are the owner's mental model:** a tree wakes its neighbours, and all of them wake theirs **at the same time**. |
| SF-6 | **Convergence, option A:** a tree woken by m neighbours in the same wave fires **once**, and its multiplier gets × m. Every convergence counts, because players cannot see branches. |
| SF-7 | **Shape D, V1 (compounding):** tree value = (own points + everything it absorbed) × its multiplier. The planted tree's value is the activation's Vitality. |
| SF-8 | **Split:** a tree woken by m trees splits its value equally between them, because the × m is already in its multiplier. |
| SF-9 | Next: test D in the real Combo Lab with the old scalar soil, then return to the soil language. |

Rejected or withdrawn: convergence options B (count only different branches; players can't see branches) and C (only m ≥ 3). Q3 (soil per fire or per cell) withdrawn once local scoring was on the table. Shapes L, L+C, W and P stay in the tracker lab for comparison. None is adopted.

## What we found

**Problem restated.** `remove` returns too little Vitality to repay the lost tree. Soil is one number per cell, and only Alder writes it (`add 1 to soil`, +0.25 per unit). The engine has no death deposit, so the Fig study could not judge whether sacrifice can pay.

**Cell properties (topic 1).** The December 17 record lists the candidates but gives no reason for each, so the reasons in the tracker are marked "recorded" or "reconstructed".
- A property is a counter **value**, not a word. `add … to P` already expresses deposit. Transfer and convert are the only new DO words soil needs.
- Test for any property: some word writes it and some word reads it.
- Proposed short list: nutrients (scores), moisture (enables convert), organic matter (death deposit, convert input). Minerals waits; a region tag may cover it. Mycelium is dropped as soil: it duplicates `roots`, is a connection rather than cell state, and would break decision 19. Toxicity is parked: it overlaps blight (`season.js`, a young removal leaves a blight snag that vanishes when cleared).
- The owner has not explicitly confirmed this list.

**How soil scores today.**
- Simulator (`src/rules.js`): each fire scores points × (1 + boosts + 0.25 × soil + graft). Vitality is the sum of fires.
- CS-1 (lab only, `reach-lib.mjs`): P = all points, B = 1 + all boosts. Same board: 360 versus 1,235.
- CS-1 details: soil counts per fire (Alder re-activation supplied 84–88% of soil on rich cells, one cell reached 251). Relays add soil with no points. Value grows with group size squared. Soil can change mid-reaction.
- Recorded conflict: T9's wording "(base + boosts) × soil" differs from CS-1 and the code ("1 + boosts + soil").

**Balatro (web research).**
- Score = Chips × Mult. Effects apply in order to running totals: +Chips, +Mult, ×Mult. Order matters (+Mult before ×Mult).
- CS-1 is Balatro's core without ×Mult. Planets, which level a hand permanently, parallel soil.
- ×Mult is gated by condition, build-up, risk or scarcity, not only rarity. Photograph and Cavendish are Common.
- Balatro stays readable because players watch each number change.

**Combolands (our case, `01-raw-mechanics.md`, `combolands-sim/src/week.js`).**
- Each run is scored locally: score = round(sum of its effect values × that building's Mult). Mult = 1 + every source reaching that building (CM-34, CM-35).
- Chains resolve as a LIFO stack (CM-17). The week total is a plain sum, then × a global Enchantment multiplier (CM-39). Each building runs at most 10 times (CM-19).
- Owner's insight: pooling one cell's soil into another tree's score is confusing. "Tree × its own land" is the easiest reading.
- With local scoring and soil read once at the start, BFS versus DFS order does not change the score; it only changes the replay.

**Double wake.**
- Under T6 a tree fires once per waker, and neighbours wake back the tree that woke them. On the "Two wake one" board, 6 trees make 13 fires. Dense clusters therefore score many times their tree count, which may explain part of Aspen's dominance. Not measured.
- Under the convergence rule, ×2 happens by default in dense blocks (9 of 16 in a 4×4 block planted from the corner). ×3 and ×4 need empty cells that make paths of different length meet at the same time. So gaps become a geometry puzzle, and `remove` could pay through rerouting waves. That last point is Claude's reasoning, not tested.
- Reach words set the ceiling for m: cross reach allows 4, square 8, `roots` more.

**Shape D, worked example.** R → A → B, 10 points each, multipliers ×1.5, ×2, ×1.5.
- V1 (adopted for test): B = 15, A = (10 + 15) × 2 = 50, R = (10 + 50) × 1.5 = **90**.
- V2 (own points only) gives 50. That is shape L with a different animation.
- V1 uses the same math as the **path multiplier rejected in CS-3** ("later trees favoured"). The owner chose it with that known. The new presentation (flowing back) may make it readable. Test before adopting.

## Tracker lab (stand-in board, not the simulator)

- 7×7 board. Producer (wakes touching trees, 10 points) and relay (wakes touching trees, 0 points). Soil 0–9. Waves, with each wave firing together.
- Double-wake toggle: fires once / fires once with × wakers / once per waker (T6).
- Five scores:
  - L: sum of points × (1 + k × soil).
  - L+C: L × (1 + c × trees lit).
  - W: sum over waves of (wave points × (1 + wave soil)).
  - D: flows back, V1 with split.
  - P: CS-1 pooled.
- Boards: two wake one, ring with arms meeting, dense block, rich land under relays, long chain on poor land, long chain on rich land, one tree, empty.
- Growth chart for a straight chain, log scale by default.
- Verified only by a script syntax check and hand-worked numbers. The Chrome extension was offline, so the page was **never viewed in a browser**.

## Still open

- Property list confirmation. Whether convert uses up moisture. Convert rate c and ratio.
- k (0.25 versus 1). +Mult versus ×Mult for soil (Balatro suggests ×Mult, deferred by the owner).
- Death deposit amounts. Toxicity versus blight.
- Engine versus lab implementation of SF-6.
- Season-end reactions under D.
- Paper trace of keep, natural death and early removal (Codex's proposal from 12-18, still pending).
- TG-7 and P7 human playtest remain open from earlier sessions.
