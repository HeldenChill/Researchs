# 05 — Sandbox-to-Game Layer

Question: what turns the core sandbox into a game? The core sandbox is defined as the minimum that still produces chains: a grid, building types with trigger, reach and effect, free placement, and the trigger queue with caps. Everything else is a game-layer element. Each element below names what it restricts under L15, which state or action it touches ([03](03-basis-state-action-operators.md) IDs), the experience it is meant to give, and the gameplay evidence of its effect. Evidence uses only gameplay observations (CL-2).

## 1. Core sandbox (kept as the reference)

| Part | IDs |
|---|---|
| Grid with terrain | X-1 |
| Building types, trigger, reach, effect | vocabulary |
| Free placement of any type anywhere | A-1 without hand, quota or week limit |
| Trigger queue, `match`, `score`, caps | `run`, `match`, `score`, `capCheck` |

A sandbox like this has chains (I6) but no reason to choose one placement over another except curiosity. Every element below adds such a reason.

## 2. Game-layer elements

| ID | Element | Restricts (L15) | Touches | Intended experience | Gameplay evidence |
|---|---|---|---|---|---|
| G-1 | One placement per week | Actions | A-1, `advanceCalendar` | Each choice weighs; opportunity cost of a cell [S-1 section 2] | Reviews say there is almost no dead time and every move matters [S-1 section 9] |
| G-2 | Hand of 3 from 2 guilds plus Neutral | Vocabulary (per run) and actions (per week) | X-14, X-15, MA-1 | Adapt to what you are dealt; plan around likely draws | Weak guild pairs "depend on draw luck" [S-1 section 5] |
| G-3 | Quota per milestone, rising | Goals | X-7, X-9, `milestoneCheck` | Tension, then release when a final piece makes a cluster explode [S-1 section 9] | Early game hard to win, steep learning curve [S-1 section 8] |
| G-4 | Fixed weeks per milestone | Goals (time) | X-9 | Build toward a deadline | Paired with G-3 |
| G-5 | Extra-week pool for the run | Goals (softens G-3, G-4) | X-10 | Fewer unfair deaths | Reviews: fewer "unfair deaths", but each decision is less tense [S-1 section 9]; a reviewer cannot recall a close loss [S-1 section 8] |
| G-6 | Small island, cells run out | Initial state, actions | X-1, X-2 | Spatial planning: reserve the cluster centre for a multiplier [S-1 section 3] | About 80 weeks fill the island [S-1 section 3] |
| G-7 | Weekly cap per building | Actions (indirect), viability | X-6, `capCheck` | Bounded loops; "infinite" combos become discovered loops that run to the cap [CM-19] | Community frames loops as the main discovery reward [S-1 section 9] |
| G-8 | Gold versus score | Actions | X-8, A-2, A-6 | Trade a scoring cell for future rule-breaking tools | "Gold is the tool to break the game" [S-1 section 6] |
| G-9 | Shop, heirlooms, potions, blueprints | Vocabulary (adds rule rows mid-run), actions | X-11, X-12, A-5, A-6 | Joker-like build crafting between milestones | Players advise multiplier heirlooms over additive ones [S-1 section 6] |
| G-10 | Paint (Ghost, Rainbow) | Vocabulary (edits match data) | X-3, `match` | Open new combos by changing what a building sees | Community: paint and copy potions are the two main ways to break the score balance [S-1 section 6] |
| G-11 | Council: quests, votes, perks | Goals (side goals), vocabulary (perks edit categories), actions (Bribe) | X-13, A-7, A-9 | Side objectives that pay rule changes | Quests from milestone 2; Mult per vote [CM-55, CM-56]. No gameplay effect evidence found: **no evidence** |
| G-12 | Ranks and hazards | Goals (quota +20%), initial state (hazards), actions (dearer shop) | MA-2, rank config | Long-term challenge | Rated easy even at the top rank once break-tools are known [S-1 section 8] |
| G-13 | Guild XP and unlocks, also on loss | Vocabulary (across runs), actions (shop locked early) | X-18 to X-20 | Losing still pays; new toys arrive slowly | Early game feels slow because much is locked [S-1 section 10]; losing still gives XP, so early play is not discouraging [S-1 section 9] |
| G-14 | Secret guilds behind quests | Vocabulary | X-13, X-19 | Discovery | Rogues seen as the strongest guild [S-1 section 5] |
| G-15 | Duplicate-range limit | Actions | `applyAction` legality | Forces spread instead of stacking one type | **no evidence** |
| G-16 | Generated island | Initial state | X-1 | Each run reads differently | Layouts feel repetitive after many hours [S-1 section 3] |

## 3. Loops (L18, L19)

```mermaid
flowchart TB
    subgraph Meta["Meta loop: runs"]
        XP["Guild XP and unlocks"] --> Pool["Bigger vocabulary"]
    end
    subgraph Run["Run loop: milestones"]
        Quota["Quota check"] --> Shop["Shop and council"]
        Shop --> Tools["Heirlooms, paint, perks"]
    end
    subgraph Week["Core loop: week"]
        Hand["Hand of 3"] --> Place["Place one building"]
        Place --> Chain["Chain resolves"]
        Chain --> Score["Score and gold"]
    end
    Score --> Quota
    Tools --> Chain
    Pool --> Hand
    Quota --> XP
```

| Loop | Own state | Own clock | Feeds back as system state? |
|---|---|---|---|
| Core (week) | X-2, X-6, X-7 | week | Yes, into the run loop (score vs quota) |
| Run (milestone) | X-8 to X-13 | milestone | Yes: tools change `match` and Mult inside the core loop |
| Meta (account) | X-18 to X-21 | run | Yes: unlocked vocabulary enters the draw pool |

Run and core loops share state through `match` (paint, perks) and Mult (votes): a **product term inside an operator**, not a flat cost. By L21 they are candidates for I7 loop coupling. Decision dependence is plausible (what you buy depends on your engine), untested.

## 4. Findings for the sandbox-to-game question

1. **The game layer is mostly restriction, not new simulation.** Of 16 elements, 13 restrict, gate or soften; only G-9, G-10, G-11 add rule rows during a run (G-13 and G-14 add vocabulary between runs). The chain sandbox did not need more rules to become a game; it needed scarcity (G-1, G-2, G-6) and a target (G-3).
2. **Scarcity turns placement into a decision.** One move per week (G-1) plus a 3-card hand (G-2) plus a filling island (G-6) give every placement an opportunity cost. Without them the sandbox has no wrong move.
3. **The quota is the only hard goal; everything else softens or extends it.** G-5 extra weeks and G-13 XP-on-loss remove the sting. Evidence suggests they also remove tension.
4. **Rule-editing tools (G-9, G-10, G-11) are both the depth and the leak.** They create I1 affordance shifts and the run-loop coupling, and the evidence names them as the reason the game becomes easy. The design gives the player tools to break the score curve, and the quota curve does not keep up.
5. **Perceivability lags the layer.** No reach preview and hidden order (CM-70, CM-18) make the game legible only through trial; reviews frame discovery as the fun, which may depend on this opacity.
