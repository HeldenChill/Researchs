# Session 2026-12-14: Combolands as Logical Space, Pass 1 and visual overview

## Context and decisions
- Owner had two private claude.ai artifacts on Combolands (page `068b6e90-…`, Doc `02e0cb67-…`). Imported into `docs/explorations/combolands-logical-space/source/` (Doc as Markdown via base64 export, 29,444 bytes; page as HTML, 673 lines).
- Purpose (owner): foundation for Forest_Bloom, which is stuck turning a sandbox into a game (Combolands is by Terra Nil's studio, Crux Games), plus a theory test case. Order: finish Combolands first; Forest_Bloom mapping is a later step with its own gate.
- CL-1: research docs and plan in English. CL-2: gameplay only, no market study (06 file cut). Approach A: paper decomposition now, simulation is Pass 2.
- Design (Vietnamese, CL-1 and CL-2 recorded): `.cursor/plans/design/2026-12-14-combolands-logical-space.md`. Plan (English): `.cursor/plans/implement/2026-12-14-combolands-logical-space.md`. Executed inline (executing-plans) on branch `explore/combolands`; ledger in `.superpowers/sdd/2026-12-14-combolands-logical-space/progress.md`; final review was self-review (no subagent by project rule).

## Pass 1 results (docs/explorations/combolands-logical-space/)
- 00 P0 written backward: R-1 to R-12; targets I6 primary, I1, I3, I5 (at risk); viability V-1 to V-5.
- 01: 13 sources (deilru triggers, council, buildings guides; newgamewiki; SteamDB v1.0.6, v1.0.7; forum and review snippets), CM-1 to CM-72. Two fetches failed (consumables wiki, forum thread, HTTP 403).
- 02: D-1 to D-15. Key: Mult adds per building (S-2 combo lab wrong); 132 drawable buildings; 15 councillors.
- 03: building-level basis (trigger, reach, effect); X-1 to X-21; A-1 to A-9, MA-1 to MA-3; week operator chain (on-create, heirlooms, 5 priority tiers random inside a tier, LIFO queue, cap 10 per building per week, enchant, calendar); paint as two-level operator data; CQ-1 to CQ-8.
- 04: P2 to P4 passed on paper (enchantment moved to derived, CQ-9; CQ-10 paint conflict); P5 to P7 pre-registered, PENDING.
- 05: game layer G-1 to G-16; 13 restrict, gate or soften, 3 add rules mid-run; run and core loops coupled through match and Mult (I7 candidate, untested).
- 07: 9 traps (trap 9 invisible emergence is a fail risk), hazards H-1 to H-6, lesson proposals LP-1 to LP-5 (now absorbed into playbook v3.10).

## Visual overview
- `Combolands-Logical-Space-Overview.html`: same CSS, rail, step explorer and timeline engine as `G:/Unity/Project/Forest_Bloom/docs/ForestBloom-Logical-Space-Overview.html` (engine renamed `window.comboMotion`). Sections: overview, 01 basis, all spaces explorer (11 steps), inside each space (10 animations plus 10 Mermaid write/basis/read diagrams), 02 one week (27 s), 03 chains caps paint (22 s), 04 gates, 05 sandbox to game, sources.
- Built by assembling scratch parts (body, detail generator, scenes); checked in Chrome through `python -m http.server 8791` (file:// is blocked for automation): 12 animations mount, 10 diagrams render, no console errors.
- First build missed the per-space section; owner noticed. Lesson recorded in playbook.

## State
- All uncommitted on `explore/combolands`. Playbook bumped to v3.10 (Combolands lessons in section 4).

## 2026-12-15: primitives (CL-3)
- Owner approved the primitive set in `docs/explorations/combolands-logical-space/08-primitives-and-interaction-depth.md`: When (placed, every N weeks, on signal), Select (reach, filter, connect), Do (add, boost, change, activate), Limit (cap, duplicate range); enclosure is a Wall parameter. Checked against CM-1 to CM-72, not the 132 buildings.
- Finding: a count of interaction terms is meaningless without naming features; depth sits in `runs` (chains), which the player cannot see. Pass 2 extra test: score predicted without chains versus full sim.
- Stress test on 14 hardest buildings (about 121 of 132 read): only Reservoir and Plot fit CL-3 as is. Owner approved all four fixes (CL-4): `modify` verb, counter on a piece, `placement rule`, value source as parameter. Next test: Arcane, Rogues and a held-out sample.
- Discussion board added to the overview HTML (`#discuss`): owner tracks and answers by ID there.
- Uncommitted on `main`.

## Next session
1. Owner review of `00` and `05`.
2. Decide Pass 2 (headless simulator for P5, P6: M6 best vs random cell, dominant engine).
3. Decide and start the Forest_Bloom mapping: which Combolands game-layer elements (scarcity, quota, hand, rule editors) transfer to Forest_Bloom.
4. Open questions CQ-1 to CQ-10.
