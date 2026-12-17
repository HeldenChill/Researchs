# Forest_Bloom session — multiple placements, seed energy and discovery — 2026-12-17

**Superseded as resume point by [economy + vocabulary note](2026-12-17-forest-bloom-economy-vocabulary-session.md).** Old resume line: Next step: write design doc + plan for the multi-placement economy core (E1, E2, E4, E6) and 5 bot play styles (E5: network builder, fuel farmer, saver, spreader, old greedy baseline), then build inline test-first on branch `feat/forestbloom-triggers` (or a child branch). Owner decisions E1 to E7 are at the end of this note. Explainer updated (E7 done, commit c17a4bf). Follow-up to [tree chains and soil](2026-12-17-forest-bloom-tree-soil-session.md). Design discussion only. The simulator still chooses one placement per season. Earlier wave results, tests and the pending branch merge belong to the prior session. No new simulation, UI test, implementation or merge decision. The owner selected a baseline for testing. Rationale below includes design arguments discussed together. Suggested measurements and unresolved details remain proposals.

## Why change placement?

The owner wants more trees to produce more offspring and accelerate forest growth. One placement per season can leave the board sparse even with many births. Automatic planting previously risked exponential growth and gave players too little say over the forest. Preserve age, adjacency and cooldown rules for reproduction. Regulate how many offspring reach the board through player choices and a tunable exchange rate.

Every offspring offers three choices. Plant its genetics in a deliberate location, keep it for a future combination, or sacrifice it to play another card. Even a failed cross can help build a network. A good cross carries a real opportunity cost. Keep the earlier goal of readable, player-initiated blooms. More placements alone do not prove better chains.

## First playable loop

1. Start each season with three fresh pool cards and access to stored offspring. Previous unused pool draws rotate out. A fixed draw keeps breeding relevant after the third pool play. Refilling after every play could turn hybrids into fuel for an endless supply of defaults.
2. Place one legal card free, from either source. Resolve its reactions in waves. Observe the outcome before deciding where and what to plant next.
3. Stop voluntarily or request extra placements. Review proposed sacrifices and confirm before consuming seeds. Pay 1 energy for the first extra placement, 2 for the next, then 3 and so on. Repeat while willing and able. Each planted card and each sacrificed seed is consumed once. Preserve value between seasons as seeds so genetic options remain open.
4. Advance seasonal timers, aging, natural breeding and cooldowns once per season. Keep the existing once-per-event rule across the whole season. Distinct planted sources can trigger distinct responses. Do not reset reaction history on every play. Retain prior newborn reaction restrictions. Exact sequencing of seasonal effects relative to placement waves needs a paper trace.
5. Release all newborns to storage after season end. Even a forced birth during the first placement cannot fund or supply another placement this season. This breaks the immediate breed → convert → plant → breed loop. Reset placement cost next season.

### Cost and inventory check

Fixed prices (for example two seeds per play) slow proportional growth but can still allow exponential growth if births scale with population. Population-based prices tax large forests directly. The owner chose increasing marginal cost to reward productivity with diminishing returns and avoid a hard placement cap.

For k extra plays from season start, total cost T(k) = k(k+1)/2. After j extras already played, another k cost T(j+k) − T(j). With E energy the cost alone permits floor((√(1+8E)−1)/2) extras. This square-root bound concerns spending in one season. It gives no guarantee of population stability or bounded storage.

| Total plays | Seeds converted at yield 1 | Minimum hybrids planted | Minimum stored seeds needed |
|---:|---:|---:|---:|
| 1 | 0 | 0 | 0 |
| 2 | 1 | 0 | 1 |
| 3 | 3 | 0 | 3 |
| 4 | 6 | 1 | 7 |
| 5 | 10 | 2 | 12 |
| 6 | 15 | 3 | 18 |
| 10 | 45 | 7 | 52 |

Assumes three playable pool draws, enough legal cells and sufficient eligible sacrifices. Example for four plays with seven offspring saved. Reserve one hybrid to plant, use a free pool card, sacrifice one then two seeds for the remaining pool plays, sacrifice three for the reserved hybrid's placement. Six seeds alone cover the energy but leave no fourth card. A protected seed can still be planted.

## Energy yield experiments

| Energy per converted hybrid | Common | Uncommon | Rare | Epic | Legendary |
|---|---:|---:|---:|---:|---:|
| A. Fixed (first) | 1 | 1 | 1 | 1 | 1 |
| B. Rarity-based | 1 | 2 | 3 | 5 | 8 |
| C. Moderate bonus | 1 | 1 | 2 | 2 | 3 |

One free placement each season. Extra placements cost 1, 2, 3… energy, resetting each season. Pool cards and hybrids both eligible. Store hybrids until needed. Decide how to handle excess yield before testing B and C.

Owner considers breeding Legendary seeds for fuel a valid strategy. Proposed comparison uses matched random seeds and identical placement costs. Compare deliberate fuel farming against planting valuable hybrids. Track placements, living trees, board occupancy, hybrids planted versus converted by rarity, and Vitality over time. Check whether fuel farming crowds out other strategies.

## Placement timing experiments

Owner chose a fixed hand of three fresh pool cards per season, with no midseason refill. Stored hybrids are available alongside them. Once all three pool cards are played, further placements require stored hybrids.

Owner wants both tested. Start with A alongside fixed yield and origin-based conversion.

- A. Immediate. Resolve placement reactions after each card. Player sees results before choosing the next card.
- B. Simultaneous. Commit all placements before resolving their reactions together at season end.

Keep aging, natural breeding and timers once per season. Share the once-per-event reaction history across all placements in a season. Proposed comparison holds other rules fixed and measures player-started chains, Vitality and forest growth. No results yet.

## Stored hybrid lifetime

Owner chose A first. Retain all three for simulation and playtesting in the real game with visuals and UI.

- A. Never expire. Stored hybrids retain full conversion value indefinitely.
- B. Limited lifespan. Unused hybrids expire after a configurable number of seasons.
- C. Gradual energy decay. Hybrids remain plantable indefinitely while conversion yield falls with age.

Suggested simulation measures include inventory size and age, placements, conversion losses and forest growth. In playable tests, observe whether players can spot unexpected combinations, find saved seeds and review conversions as inventory grows. Check whether expiry or decay creates pressure to manage inventory every season. Simulation alone cannot settle usability. Lifespan and decay schedule remain open.

## Discovery and conversion decisions

Newborn hybrids enter inventory after the season ends. They can first be planted or converted next season, even if an immediate reaction produced them earlier. Applies to both timing experiments.

Only hybrids may convert. Original starter cards never qualify. Owner wants both eligibility rules tested separately from energy yield.

- A. Origin-based (first). Only offspring received directly from breeding qualify, including saved offspring. A pool draw of a previously kept hybrid cannot convert.
- B. Genome-based (later). Also allow hybrid cards drawn from the pool to convert.

First test pairs origin-based eligibility with fixed yield. For the next comparison, change eligibility alone and track how much energy comes from pool draws versus forest breeding.

- Group hybrids and allow custom filters. Absolute rarity uses role-specific Potency and Uniqueness from frozen reference breeding frequencies.
- Track WHEN + SELECT + DO across runs, ignoring numerical variations. NEW! until inspected, then Unproven until player witnesses successful activation. Witnessing success first goes directly to Familiar.
- Suggest conversions for requested extra placements. Player reviews and confirms. Protect highest-Potency copy per NEW! or Unproven combination and all favorites and watchlist matches.

## Finding genetics without reading hundreds of cards

The owner wants players to discover both intended and surprising combinations themselves. Group by functional genes for browsing and support player-defined filters and watchlists for known goals. A player looking for On Death → any target → Activate can find it directly. Beginners need reasons to inspect combinations they would never search for. A separate Seed Bank screen, visual trait language and permanent encyclopedia were discussed but remain optional UI proposals. Retention across seasons and discovery history across runs are separate. No decision carries inventory into another run.

### Exceptional seeds

- Legendary can mean exceptionally powerful, exceptionally unusual, or both. The owner chose absolute ratings so the same genome keeps its identity even after a player learns to mass-produce it. Relative rarity would change with the player's population. Suggested display takes the higher of the two tiers and shows why. Exact aggregation and thresholds still need calibration.
- Potency compares trees within their role. Candidate inputs include producer output and frequency, amplifier magnitude and target count, relay reach and trigger accessibility, breeder cooldown and regulator flexibility. Scoring words individually misses interactions. Live board scoring risks solving the puzzle and changes by context. Standardized simulations could calibrate role formulas later. Mixed roles remain open.
- Uniqueness uses frequencies from large breeding simulations with a fixed reference population, then freezes the lookup. This avoids hand-assigned rarity and complex exact probability calculations. Distance from starter trees alone says little about frequency. Define reference parents, policy, generations, mutation settings, grouping and unseen cases before calibration. An unobserved combination may reflect limited sampling.
- Example from discussion, hypothetical only. A self-killing newborn may look weak yet enable death reactions. Common relays can outperform Legendary producers in the right forest. Rarity directs attention without prescribing a move.

### Familiarity across runs

Use functional WHEN + SELECT + DO, ignoring numerical differences. Boost +5 and +10 share discovery when trigger and target match. Changing neighbors to connected trees or Boost to Activate creates another discovery. Numeric mutation spam would obscure real discoveries. WHEN + DO alone would hide targeting changes.

| What happened | Visible group status |
|---|---|
| First encounter, still uninspected | ✦ NEW! |
| Player opened details, no witnessed success | ◇ Unproven |
| Player witnessed successful activation, even before inspecting | Familiar, no badge |

One badge per group. Merely appearing in a list, planting, a failed activation or an unseen outcome cannot establish familiarity. Persist progress across runs so repeats do not flood the player and overlooked discoveries stay visible. Define what counts as witnessed during fast-forward or replay before UI testing.

### Smart conversion

Player requests extra plays. Show required energy, suggested low-priority sacrifices, protected groups and confirmation. For three extras from zero, six one-energy seeds suffice for payment. Manual bulk selection demands repeated sorting. Automatic disposal can erase a valuable discovery before the player sees it.

Protect one highest-Potency representative of each NEW! or Unproven combination so experimentation stays possible without locking hundreds of duplicates. Other copies may be proposed unless favorited or watched. Always protect individual favorites and watchlist matches in suggestions. Exact ranking, ties, overrides, reserving planned cards and handling insufficient unprotected supply remain open.

## Experiment rationale and handoff

| Variable | Why start here | What the alternative tests |
|---|---|---|
| Fixed yield | Isolate placement costs and give weak offspring equal fuel value | Moderate and strong bonuses may support deliberate Legendary farming. Owner sees this as a legitimate strategy. |
| Direct offspring only | Energy reflects forest reproduction | Genome eligibility lets deck building supply energy. Same Golden Oak qualifies when bred, but only the alternative accepts its later pool copy. Track acquisition separately from lineage. |
| Immediate reactions | Player adapts to each visible chain | Simultaneous commitment asks players to plan the full arrangement before seeing results. |
| Unlimited retention | Preserve long-term plans and measure accumulation first | Expiration encourages spending. Decay preserves genetics while reducing stored purchasing power. Test both for UI burden too. |

Three yields × two eligibility rules × two timings × three lifetimes = 36 possible configurations. Start with the baseline above, then vary one factor at a time before testing interactions. Decide overpayment and fractional decay rules before relevant comparisons. Specify seasonal timing for both modes. Compare against the old single-placement loop under matched conditions. Use agents capable of saving, sacrificing and building networks. The prior bots rarely built Aspen networks, limiting conclusions about deliberate play.

Report births separately from plantings, conversion, remaining stock and losses. Track player-started reactions, chain depth, board fill, Vitality, strategy diversity and outlier runs. Then compare playable versions with real visuals and UI. Observe whether players spot surprises, remember unfamiliar abilities, trust sacrifice suggestions, regret lost seeds or spend turns sorting. Keep economic results and player evidence separate. See [Universal Playbook §4, v3.22](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md).

## Owner decisions on Claude review (2026-12-17, later)

| # | Item | Decision |
|---|---|---|
| E1 | Same network re-fired by a second placement | Each placement is its own event scope: once-per-event history is counted per placement chain, not per season. A second placement next to the same Aspen re-fires the network. Season-end run has its own scope. |
| E2 | Timer timing with several placements | Timers fire once, at season end (season-end run, autonomous origin). Placement chains are purely player-started. |
| E3 | Early game | One placement per season until hybrids exist is accepted. |
| E4 | First build scope | Economy core only: placement loop, energy, storage, origin-based conversion, fixed yield 1. Rarity, Potency, Uniqueness, familiarity, smart conversion stay design notes until playable UI test. |
| E5 | Bots | Build several bots with different play styles to cover the combinations (not one best bot). |
| E6 | Engine | Approved: split runSeason into repeatable placement step (own chain) and season-end step (timers, aging, breeding, end-of-season chain). |
| E7 | Explainer | Update ForestBloom-Word-Game-Explainer.html with new trigger words, reaction trees and the multi-placement system. |

## Session end state (2026-12-17)

- E7 done: explainer `docs/explorations/forest-bloom-word-game/ForestBloom-Word-Game-Explainer.html` rebuilt from `prototypes/forestbloom-explainer/page.html` (title "22 words"; new sections react, waves, rtrees, place, bots, board with status badges). Commit c17a4bf on `feat/forestbloom-triggers`. Headless shot: no console errors.
- Not built yet: E1 per-placement event scope (current code scopes once-per-event per season), E2 timers at season end, multi-placement loop, energy, storage, conversion, new bots.
- Open: soil properties, soil formula, soil depletion, sprout birth cap, runaway planner seed 2 (667,055, Oak x Aspen line), branch merge (owner has not chosen merge/PR/keep).
- Playbook v3.23 lessons added.
- Uncommitted on disk (owner's call): this note, tree-soil note, soil-depletion note, design + plan files for triggers, CLAUDE.md, AGENTS.md, playbook.

## Economy core built (2026-12-17, later)

- Branch `feat/forestbloom-economy` (from `feat/forestbloom-triggers`), 5 commits, 85/85 tests, not pushed or merged. Design `.cursor/plans/design/2026-12-17-forest-bloom-multi-placement-economy.md`, plan `.cursor/plans/implement/2026-12-17-forest-bloom-multi-placement-economy.md`.
- Built: E1 per-placement scope, E2 timers at season end, E6 split (`src/economy.js`: startSeason, play, placeStep, endSeason), storage, origin conversion, yield 1; 5 bots `src/bots.js` (greedy, network, farmer, saver, spreader); report `src/economy-report.mjs`, doc 11.
- Result (doc 11, seeds 1-10): farmer median V 37,915.6, saver 8,551.3, network 6,875, spreader 6,383.8, greedy 2,451.3, old single 2,412.5 (3 seeds, stop rule hit at seed 3). Forests stay at 2.5 to 6 trees in every row. Fuel beats planting hybrids at yield 1.
- Open: why forests stay tiny (death-cause count first), old single loop slow on seed 3, next one-factor comparisons (yield B/C, genome eligibility, simultaneous timing, expiry/decay), owner merge choice.
- Later 2026-12-17: snag rot knob `snagRot` (rot 4 clears board, V up, trees still <= 11.5: cap ~ placements x lifespan since births go to store). Owner REJECTED births sprouting on board (loses player control, breaks placement loop); chose C longer lifespans, knob `lifeScale`. x2: farmer 22.5 trees, median V 1.8M (runaway); snags still 46 to 86 cells. Doc 11 addenda. Board 12 x 12.
- Owner KEEPS the exploding economy (no brake wanted). Doc 11 addendum (lifeScale 3): best seed farmer 6 = 16.4M, engine is width x repeats x soil (29-tree Aspen network re-fired ~10x/season via E1; soil to 392, Yew multiplier 96.25), max 5 waves. Longest chain farmer seed 8 = 8 waves, Fig kill > Rowan death clear > Elder remove > activate loop ran twice, but 83% gain in wave 2. Peak forest network seed 4 = 72 trees + 72 snags (board full), all Hawthorn-line hybrids. Open: deep waves pay little, soil depletion, Hawthorn monoculture.
