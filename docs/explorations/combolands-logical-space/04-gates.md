# 04 — Gates P2 to P7 (Playbook Steps 7 to 12)

P2 to P4 are checked on paper against [03-basis-state-action-operators.md](03-basis-state-action-operators.md). P5 to P7 need a simulator or players; their measures are pre-registered here (L14) and their status is **PENDING**.

## P2 Independence (Step 7)

| Variable | Derivable from others? | Verdict |
|---|---|---|
| X-1 terrain, X-2 buildings | No | Keep |
| X-3 paint marks | No; set by a player action | Keep |
| X-4 upgrades | No | Keep |
| X-5 counters | No; depends on placement week | Keep |
| X-6 runs used this week | Not from layout alone; depends on queue history this week | Keep. Transient: zero at every week boundary, so a save taken between weeks can drop it |
| X-7 population | No; accumulated history | Keep |
| X-8 gold | No | Keep |
| X-9 week, milestone | No | Keep |
| X-10 extra-week pool | No | Keep |
| X-11, X-12 stocks and heirlooms | No | Keep |
| X-13 votes, quest | No | Keep |
| X-14 hand, X-15 pool and seed | Hand is derivable from seed plus pool plus draw count | Keep seed and pool; hand is derivable only if draws are deterministic. Keep X-14 (simpler) |
| X-16 enchantment | Yes if it starts at a fixed value and only decays: equals max(1, start − 0.1 × weeks elapsed) | **Moved to derived** unless an item raises it (CQ-9) |
| X-17 shop offer | Derivable from seed only if deterministic | Keep |
| Mult, trigger graph, Milestone Score, quota | Yes | Derived (already) |

Ontology class check: no variable in 𝒮 is a formula, resolver or table. Pass.

## P3 Completeness (Step 8)

Coverage of P0 requirements by state, actions and operators. A witness is a construction from sources, not a logged run.

| R | Covered by | Witness (paper) |
|---|---|---|
| R-1 one placement per week | A-1, `applyAction`, `advanceCalendar` | Place ends week (CM-14) |
| R-2 chains | `run`, `triggerOthers`, queue | Marketplace fires Stalls (S-2 combo lab, Commercial) |
| R-3 placement decides reach | X-2, `match` | Barracks scores per rock in range (CM-30) |
| R-4 additive, Mult, negative | `score`, derived Mult | Wall +3 gives ×4; Bandit Camp −150 (CM-35, CM-40) |
| R-5 limited choice | X-14, X-15, `drawHand`, MA-1 | Hand of 3 from 2 guilds plus Neutral |
| R-6 quota pressure, extra weeks | X-9, X-10, `milestoneCheck` | CM-1 to CM-3 |
| R-7 rule-changing tools | X-3, X-12, X-13, `match` reading effective categories | Ghost Paint on Marketplace triggers non-Stall (S-1) |
| R-8 gold competes with score | X-8, A-2, A-6, gold effects in `run` | A gold building occupies a cell that could score |
| R-9 loops terminate | X-6, `capCheck` | Cap 10 per building per week |
| R-10 loss still advances | X-18 to X-20 | XP on loss (CM-7) |
| R-11 rank difficulty | MA-2, rank config | CM-2, CM-62 |
| R-12 payoff shown | 𝒴 only | CM-69. No state needed; correct |

Gaps: none in coverage. Weak witnesses: R-7 and R-9 depend on tier-2 sources only.

Columns that serve no requirement (YAGNI candidates): X-17 shop offer serves R-7 and R-8 indirectly; keep. Endless mode serves no R; it is outside the core P0 (noted, not removed: this is an audit).

Ablation (Step 8) needs a simulator: **PENDING**, Pass 2.

## P4 Operator algebra (Step 9)

| Check | Pair or rule | Finding |
|---|---|---|
| Order matters | on-create before heirlooms before end-of-week (CM-16) | Intentional order. A new building scores its on-create before end-of-week triggers can fire it |
| Order matters | Five priority tiers (CM-18) | Intentional: producers (Wheat Field, Sawmill, Smelter) run early so consumers (Mine, Lumberyard) see their output. Inside a tier the order is random: a **hidden nondeterminism**; two runs of the same layout can score differently when two same-tier buildings compete for capped targets. Recorded as risk H-1 |
| Order matters | LIFO queue (CM-17) | Depth-first propagation. With caps, LIFO decides which branch spends a shared target's cap first. Rule unclear (CQ-8) |
| Commutation | Mult sources | Additive inside a building, so commutative (CM-35). Order-free |
| Commutation | `score` then `enchant` | Enchantment multiplies the week total, so it commutes with the per-building sum. Order-free |
| Conflict | Ghost Paint versus Rainbow on one building | Unknown which wins; probably one paint per building (CQ-10) |
| Invariant | Termination | Runs in one week ≤ Σ caps + Philtre uses. Finite. **Holds on paper.** Hole: remove and rebuild resets a cap (CM-22); each rebuild costs a placement or a blueprint, so the bound becomes Σ caps × (1 + rebuilds), still finite |
| Invariant | Gold ≥ 0 | Spending actions check price. Holds |
| Invariant | Score | Not bounded below (CM-40). Intentional |
| Closure | Valid state in, valid out | Cap counter reset each week (X-6). Holds |

P4 status: **passed on paper**, with risk H-1 (in-tier randomness) and open CQ-8, CQ-10.

## P5 Emergence measure (Step 10) — PENDING

| Target | Measure | Threshold (pre-registered) | Detector | Runs in |
|---|---|---|---|---|
| I6 | M6 cascade length per placement, best legal cell versus random legal cell; branching ratio m | Best median ≥ 3 × random median at milestones 4 to 6; m between 0.7 and 1.2 for mid-run layouts | Trigger event log per week | Pass 2 simulator |
| I1 | M5 change in incoming-trigger count after paint or perk | ≥ 30% of uses raise some building's count by ≥ 2 | Trigger-graph diff | Pass 2 |
| I3 | M3 engine classes that win per guild pair | ≥ 2 classes in 15 of 21 pairs | Engine clustering on winning layouts | Pass 2 with agents |

Status: **PENDING**, no simulator exists.

## P6 Quality filter (Step 11) — PENDING

| Check | Pre-registered failure | Evidence so far |
|---|---|---|
| Dominant strategy | One engine class wins ≥ 70% of strong-agent runs in a pair | Reviews: once break-tools are known, play repeats [S-1]. Suggests failure; unmeasured |
| Degenerate emergence | Cascades always hit caps (saturation): ≥ 50% of buildings at cap in late weeks | Unmeasured |
| Viability V-1 to V-5 | Any violated in seeded runs | V-1 holds on paper (P4) |

Status: **PENDING**.

## P7 Player gate (Step 12) — PENDING

| Check | Pre-registered | Known risk |
|---|---|---|
| Players can predict a chain before placing | ≥ 60% of placements where the player names at least one building that will fire | No reach preview (CM-70); trigger order hidden (CM-18) |
| Players can explain a big chain after it | ≥ 50% can name the starting building and one link | Icons drop on the counter (CM-69), but the path is not drawn |
| Fun | Self-report and voluntary replays | Reviews mention "one more run" [S-1]; not our data |

Status: **PENDING**, no playtest.
