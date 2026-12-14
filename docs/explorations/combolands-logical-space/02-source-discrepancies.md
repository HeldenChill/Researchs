# 02 — Source Discrepancy Register

Claims where the imported sources (S-1, S-2) and web sources disagree, or where a number has no reliable source. Rule: the newest tier-1 or tier-2 source wins; both values are kept. Source IDs resolve in [01-raw-mechanics.md](01-raw-mechanics.md).

| ID | Claim | S-1 or S-2 value | Web value | Patch | Verdict |
|---|---|---|---|---|---|
| D-1 | Milestones per run | 10 [S-1] | 10 [S-11]; no count in S-6 | v1.0.x | Keep 10. Two independent sources, none tier 1 |
| D-2 | Weeks per milestone | 8 [S-1] | 8 [S-11]; S-6 says only "limited" | v1.0.x | Keep 8, flag unverified by tier 1 |
| D-3 | Number of buildings | 120+ (marketing), about 152 (wiki) [S-1] | 132 in draws, 123 main plus Neutral [S-5] | v1.0.7a | Use 132 for the drawable set. 152 may include hazards, resources and transformed forms. Open: CQ-1 |
| D-4 | Number of heirlooms | 100+ (marketing), 134 (wiki) [S-1] | not checked | | Keep both; unverified |
| D-5 | Number of councillors | 13+ [S-1], quoting the store | 15 [S-4]; S-6 quotes "13+" | v1.0.7a | Use 15. "13+" is a lower bound, not a contradiction |
| D-6 | One week producing 8,116 population against a 13,000 milestone quota | official screenshot [S-1] | S-4 gives a separate Milestone Score of 25 × milestone | | Not a conflict: population quota and Milestone Score are two different numbers (CM-8). The 13,000 value is a single screenshot; quota formula unknown. Open: CQ-2 |
| D-7 | Multiplier stacking | "multipliers add up" [S-1]; S-2 combo lab multiplies them | additive Mult per building, then a multiplicative Enchantment factor on the week total [S-3] | v1.0.7a | Use S-3. S-2's combo lab is illustrative only and wrong on this point |
| D-8 | Failure on a missed quota | extra weeks from a limited pool [S-1] | same [S-11] [S-12]; xmodhub says instant game over | | Keep extra weeks. xmodhub excluded by rule |
| D-9 | Early completion reward | not mentioned | gold bonus [S-6] [S-12]; +10% Milestone Score per early week [S-4] | | Both may hold; they reward different numbers |
| D-10 | Demolish limit | "only a few per run" [S-1] | Remove is an item granted by buildings and votes; no fixed per-run count found [S-5] | v1.0.7a | Model removes as a stock fed by sources, not a fixed count. Open: CQ-3 |
| D-11 | Infinite loops | stop at an activation limit [S-1] | 10 runs per building per week by default, exceptions 1 and 3 [S-3] [S-5] [S-7] | v1.0.7a | Agreement; S-3 gives the number |
| D-12 | Unlock thresholds | lowered before launch [S-1] | guild unlock conditions listed [S-5] | v1.0.7a | Use S-5 values, tagged v1.0.7a |
| D-13 | Apiary adjacency | changed in v1.0.7 [S-1] | v1.0.7 notes found do not mention Apiary [S-8] | v1.0.7 | Unverified. Do not use |
| D-14 | Tax Collector and Rainbow paint | not mentioned | fixed in v1.0.7 [S-8] | v1.0.7 | Pre-v1.0.7 reports of Rainbow not working with Tax Collector are obsolete |
| D-15 | Hand size | 3 [S-1] | 3 [S-6] | | Agreement |
