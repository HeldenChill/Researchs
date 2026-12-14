# 07 — Ontology Check, Design Hazards and Lesson Proposals (Playbook Step 13)

Checked against [03-basis-state-action-operators.md](03-basis-state-action-operators.md) and [04-gates.md](04-gates.md).

## 1. Nine ontology traps

| Trap | Result | Note |
|---|---|---|
| 1 Operator as space | Pass | Match, score, cap check and enchant are operators. No state variable is a formula |
| 2 Sacred number | Pass | No dimension count claimed. The basis is reported as three vocabulary fields plus 21 state rows; neither number is a target |
| 3 Coupling collapse | Pass | Product terms kept: score × Mult, trigger inside run, create or remove inside run, paint inside match |
| 4 Derived as basis | Fixed | Enchantment multiplier moved to derived (P2). Mult, trigger graph, quota, Milestone Score were derived from the start |
| 5 Wrong resolution | Pass, with risk | Building level matches how players reason. Risk: 132 content rows over many effect kinds; if effect kinds multiply, the effect field may need its own small grammar |
| 6 Case-study carryover | Pass | No axes from other cases. The Forest_Bloom comparison is deferred to a separate step by design |
| 7 Mixed space table | Fixed | Hand X-14 is state; observation 𝒴 kept in its own list; Milestone Score and quota moved out of state |
| 8 Hand-written interaction | Watch | Single links (Marketplace fires Stall) are written content. The emergent claim is the cascade length on a grown layout; unmeasured (P5 PENDING) |
| 9 Invisible emergence | Fail risk | The chain path is not drawn, reach is not previewed, in-tier order is random and hidden. Large chains are seen as a total, not as a cause path. Fix belongs in 𝒴 before any new rule (L13) |

## 2. Design hazards found

| ID | Hazard | Evidence | Where in the model |
|---|---|---|---|
| H-1 | Hidden nondeterminism: random order inside a priority tier can change results when capped targets are shared | CM-18, CM-19 | `resolveEndOfWeek`, `capCheck` |
| H-2 | Difficulty collapse: rule-editing tools (paint, copy potions, multiplier heirlooms) grow score faster than the quota schedule | S-1 sections 6 and 8 | G-9, G-10, G-11 against G-3, G-12 |
| H-3 | Softeners remove tension: extra weeks and XP-on-loss lower the cost of mistakes | S-1 sections 8 and 9 | G-5, G-13 |
| H-4 | Weak pairs: some of the 21 guild pairs lack a shared category bridge and rely on draw luck | S-1 section 5 | G-2, `match` |
| H-5 | Cap reset by rebuild weakens the termination bound | CM-22 | Ω safety |
| H-6 | Legibility: the trigger graph is the real board but is never shown | CM-70 | 𝒴 |

## 3. Lesson proposals for the playbook (proposal, not applied)

| ID | Proposal | From |
|---|---|---|
| LP-1 | When auditing a shipped game from secondary sources, add a **discrepancy register** to Step 1 and keep both values; a public summary page may be wrong on the exact rule that matters (here, additive versus multiplicative Mult) | D-7 |
| LP-2 | Step 5: a **per-entity activation cap** is the standard way to make chain games terminate. Record it as an invariant with its bound, and check every way the cap can reset | P4, H-5 |
| LP-3 | Step 9: check **random order inside a priority class** as a commutation question; it is a hidden source of nondeterminism | H-1 |
| LP-4 | New playbook section idea: **sandbox-to-game layer audit.** Split the core sandbox from the game layer and tag each element by what it restricts under L15. In this case the game layer was 13 of 16 restriction or softening elements and 3 rule-adding ones | 05-game-layer section 4 |
| LP-5 | Step 4: paint-like items are **rule-editing actions on match data**, a lighter form of Baba-style rule editing; the two-level operator rule covers them | 03 section 5.2 |
