# Dead paths · Pass 1 · Report

**Thermal gate overridden by the owner (2026-12-20): "ignore temperatures, run simulation".** No temperature monitor ran. Peak °C: not measured. Pauses: n/a. Load was kept light: one Node process at BelowNormal priority, serial. Stop reason: completed the census and the fixture budget.

Inputs: commit `3675da5`, Node v24.12.0, `src/` hashes in [SOURCE-REVIEW.md](SOURCE-REVIEW.md). Config for fixtures: `chainMode: 'waves'`, `scoring: 'd'`, `soilModel: 'scalar'` (all cells 0), `mutationChance: 0`, 5×5 board.

## Commands

```
node census-direct.mjs   # out/census/census.json, rows.json
node fixtures.mjs        # out/fixtures/traces.json (19 runs, 6 seasons or fewer)
```

Both were launched from PowerShell with `PriorityClass = BelowNormal`. The fixture replay was byte-identical (trace hash equal). Static soil held in all 19 runs.

## 1. Census (bounded tree grammar)

| | Count |
|---|---|
| Raw = bounds product | 52,920 (matches historical) |
| Duplicate keys | 0 |
| Invalid | 0 |
| Unsupported | 33,570 |
| Inert | 1,512 |
| Valid | 17,838 |
| Distinct engine rules | 19,350 (= valid + inert, so no engine twins) |

The biggest unsupported reasons are fired boost/modify (10,206), `pick` by random/oldest mismatch (8,766 + 945), cells kind without soil (5,724) and aura + age condition (3,528). Inert reasons: snag activate/breed (756), snag `read target age` (378), roots over snags (378). The "aura condition dropped" reason is 0, which confirms D14: that classifier branch is dead code. Unsupported shows a compiler limit, not a lack of gameplay value.

## 2. Fixture evidence (engine-witnessed)

| Id | Interaction | Result |
|---|---|---|
| F1a | removal | Remover kills a young conifer, which emits `death`. Rowan hears it, clears the snag and scores +20. The cell can be planted again in the same season. |
| F1b | control | Without a clearer, a blight snag blocks the cell for 3 seasons and nothing fires (D12). |
| F1c | removal | `remove` event, then Elder activates Hawthorn (+5). The 4-link chain works. |
| F2a | activation | A planting wakes Aspen, which activates Oak and Hawthorn through roots. |
| F2b | control | Aspen activates Birch, an aura-only tree: no fire. Dead link. |
| F2c | wakers | Two activators wake one Scorer: **one fire, 2 wakers, value 10×2 = 20**. Shape D doubles the value for each extra waker. |
| F2d | D4 | Hawthorn next to the activated tree, but not targeted, **does not fire**. Its reach is ignored. |
| F3a / F3c | timer | With Willow, Oak `every 2` fires every season (3 fires in 3 seasons). Without Willow it fires 2 in 4. |
| F3b | control | `every 1` under Willow stays at 1: the minimum clamp holds, and Willow adds nothing. |
| F4a / F4b | boost | Scorer inside Birch's aura scores 15, outside it 10. |
| F4c | boost on relay | A boosted activator lifts a downstream scorer to 15. Under Shape D, a boost on a non-scoring relay counts. |
| F5a | birth | Linden breeds: each parent loses 1 lifespan, the child goes to hand, and Midwife `on birth` scores +10. |
| F5b | control | Linden with no partner: no birth and no cost. |
| F5c | board breed | Board breeding emits `birth` (Midwife +10) at **no lifespan cost** (D11). |
| F6a / F6b | spatial | A cross reach misses a diagonal target; changing only the shape to diagonal makes the link legal. |
| F7 | D2 | `add 7 to cooldown` scores **+7 Vitality**. Confirmed silent meaning change. |

## 3. Findings

**Proven structural dead ends**
- Activating a tree with no `every` or `on activate` rule, such as an aura tree (F2b).
- `on activate` with any reach beyond the tree itself: reach is ignored (F2d). All reach variants collapse into one family.
- Within the bounds, snag-kind sentences that activate, breed or read age, and roots over snags (census inert).
- `modify timer` aimed at `every 1` trees (F3b).

**Meaningful terminal effects:** `add` to Vitality; `boost`, which also counts on relays (F4c); `modify timer` on N ≥ 2; snag clearance, which frees a cell (F1a).

**Situational blockers:** snags are permanent without a clearer in reach (F1b). `on birth` needs a partner or a ready pair (F5b). Reach shape decides links (F6). Each tree fires once per run (F2c).

**Unresolved economic questions:** whether sacrificing a living tree for a death chain is worth it (F1a costs a tree for +20); whether waker stacking (F2c) is too strong a lever; whether lifespan-free board births make Linden worse than doing nothing.

**Complementary combinations with current words:** Remover + Rowan + Elder + Hawthorn (F1c); several activators converging on one high-base scorer (F2c); Birch next to a relay hub (F4c); Willow only next to trees with `every` of 2 or more.

**Gaps to repair (no new mechanics proposed):** D2 and D3 silent meanings should be rejected by validation; D4 contradicts doc 12; there is no tree word that clears snags other than `remove` on snags; aura-only trees cannot use `activate`.

## 4. Owner decision

**D4: should `on activate` be heard in reach (as doc 12 FBW-18 says), or should doc 12 say "when this tree is activated" (as the engine does)?** This decides whether Hawthorn-style listeners form a family of their own or remain one target-only relay.

## Not done

Full family grouping and the edge table over all 17,838 valid rows; the supervisor mock and monitor-loss test (moot under the override); fixtures for timer increase (positive `by`) and for blight-spread `death` chains.
